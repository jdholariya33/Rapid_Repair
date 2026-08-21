import pandas as pd
import numpy as np
from datetime import datetime

def clean_telemetry_data(service_requests_path: str, transactions_path: str, output_path: str):
    """
    Cleans raw database CSV exports, handles missing GPS coordinates,
    formats timestamp columns, and creates a consolidated dataset for Power BI.
    """
    print(f"Loading data from: {service_requests_path} and {transactions_path}")
    try:
        # Load datasets
        df_reqs = pd.read_csv(service_requests_path)
        df_txs = pd.read_csv(transactions_path)
    except FileNotFoundError as e:
        print(f"Error: {e}. Generating mock datasets instead...")
        df_reqs = generate_mock_requests(50)
        df_txs = generate_mock_transactions(df_reqs)

    # 1. Handle Missing/Invalid Coordinates
    df_reqs = df_reqs.dropna(subset=['latitude', 'longitude'])
    df_reqs = df_reqs[(df_reqs['latitude'].between(-90, 90)) & (df_reqs['longitude'].between(-180, 180))]

    # 2. Parse Timestamps
    date_cols = ['created_at', 'accepted_at', 'started_at', 'completed_at']
    for col in date_cols:
        if col in df_reqs.columns:
            df_reqs[col] = pd.to_datetime(df_reqs[col], errors='coerce')

    # 3. Calculate Service Timeframes
    if 'started_at' in df_reqs.columns and 'completed_at' in df_reqs.columns:
        df_reqs['job_duration_minutes'] = (df_reqs['completed_at'] - df_reqs['started_at']).dt.total_seconds() / 60.0
        # Replace negative or extreme outliers with NaN
        df_reqs.loc[df_reqs['job_duration_minutes'] < 0, 'job_duration_minutes'] = np.nan
        df_reqs.loc[df_reqs['job_duration_minutes'] > 480, 'job_duration_minutes'] = np.nan # >8 hours is an anomaly

    # 4. Merge Requests and Transactions
    df_merged = pd.merge(df_reqs, df_txs, left_on='id', right_on='request_id', how='left', suffixes=('_req', '_tx'))

    # 5. Fill payment status defaults
    df_merged['payment_status'] = df_merged['payment_status'].fillna('UNPAID')
    df_merged['amount'] = df_merged['amount'].fillna(0.0)

    # Save to clean CSV for Power BI Import
    df_merged.to_csv(output_path, index=False)
    print(f"Cleaned dataset saved successfully to: {output_path} ({len(df_merged)} rows)")
    return df_merged

def generate_mock_requests(count=50):
    """Generates mock request data for testing."""
    categories = ['Plumbing', 'Electrical', 'AC Repair', 'Carpentry', 'Appliance Repair']
    statuses = ['COMPLETED', 'CANCELLED', 'IN_PROGRESS', 'ARRIVED']
    
    np.random.seed(42)
    return pd.DataFrame({
        'id': [f"req_{i:03d}" for i in range(count)],
        'customer_id': [f"cust_{np.random.randint(10, 99)}" for _ in range(count)],
        'worker_id': [f"work_{np.random.randint(10, 99)}" for _ in range(count)],
        'category': np.random.choice(categories, count),
        'latitude': np.random.uniform(19.01, 19.20, count),
        'longitude': np.random.uniform(72.80, 72.95, count),
        'status': np.random.choice(statuses, count, p=[0.75, 0.15, 0.05, 0.05]),
        'base_charge': np.random.uniform(200, 1000, count).round(2),
        'convenience_fee': [50.00] * count,
        'parts_charge': np.random.uniform(0, 1500, count).round(2),
        'discount_applied': np.random.uniform(0, 150, count).round(2),
        'created_at': [datetime.now() for _ in range(count)],
        'started_at': [datetime.now() for _ in range(count)],
        'completed_at': [datetime.now() for _ in range(count)]
    })

def generate_mock_transactions(df_reqs):
    """Generates matching mock transactions."""
    df_completed = df_reqs[df_reqs['status'] == 'COMPLETED']
    count = len(df_completed)
    return pd.DataFrame({
        'id': [f"tx_{i:03d}" for i in range(count)],
        'request_id': df_completed['id'].values,
        'amount': (df_completed['base_charge'] + df_completed['convenience_fee'] + df_completed['parts_charge'] - df_completed['discount_applied']).values,
        'payment_method': np.random.choice(['UPI', 'CARD', 'CASH'], count),
        'payment_status': ['PAID'] * count
    })

if __name__ == "__main__":
    # Test cleaning execution
    clean_telemetry_data(
        "c:/Users/HP/Downloads/Rapid_Repair Data/service_requests_rows.csv",
        "c:/Users/HP/Downloads/Rapid_Repair Data/transactions_rows.csv",
        "./analytics_bi_export.csv"
    )
