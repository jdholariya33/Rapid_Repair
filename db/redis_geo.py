import redis
import json

# Connection to Redis Geospatial Engine
r = redis.Redis(host='localhost', port=6379, db=0, decode_responses=True)

# Geokey for online workers index
GEO_KEY = "active_workers:location"

def update_worker_location(worker_id: str, lat: float, lng: float, tier: str):
    """
    Saves or updates worker coordinates in the Redis geospatial index.
    Also caches worker meta metadata for O(1) query lookups.
    """
    # GEOADD adds the member with coordinates (longitude first in Redis)
    r.geoadd(GEO_KEY, (lng, lat, worker_id))
    
    # Store metadata in a separate hash mapping
    meta_key = f"worker:{worker_id}:meta"
    r.hset(meta_key, mapping={
        "tier": tier,
        "online": "true"
    })
    r.expire(meta_key, 30) # Locations expire in 30 seconds if not refreshed

def find_nearest_workers(customer_lat: float, customer_lng: float, initial_radius_km: float = 2.0, max_radius_km: float = 15.0):
    """
    Finds nearest workers within an expanding radius.
    Binds the lookup logic to Socket.io triggers.
    """
    radius = initial_radius_km
    workers = []
    
    while radius <= max_radius_km and not workers:
        # GEORADIUS finds members in the radial circle
        # Returns (worker_id, distance)
        results = r.georadius(
            GEO_KEY, 
            longitude=customer_lng, 
            latitude=customer_lat, 
            radius=radius, 
            unit="km", 
            withdist=True, 
            sort="ASC"
        )
        
        for res in results:
            w_id, dist = res
            meta = r.hgetall(f"worker:{w_id}:meta")
            # Filter online/approved workers
            if meta.get("online") == "true":
                workers.append({
                    "worker_id": w_id,
                    "distance_km": float(dist),
                    "tier": meta.get("tier", "BRONZE")
                })
        
        if not workers:
            radius += 3.0 # Expand search circle by 3km
            
    return {
        "search_radius_km": radius,
        "workers_found": len(workers),
        "results": workers
    }

# Mock Execution
if __name__ == "__main__":
    # Add mock workers in Mumbai/Mumbai suburbs
    update_worker_location("worker_101", 19.0760, 72.8777, "GOLD")
    update_worker_location("worker_202", 19.0820, 72.8900, "BRONZE")
    update_worker_location("worker_303", 19.1200, 72.9100, "PLATINUM")
    
    # Search from nearby coordinates
    print("Searching for online technicians...")
    nearby = find_nearest_workers(19.0790, 72.8800)
    print(json.dumps(nearby, indent=2))
