import requests
import pandas as pd
import os
from datetime import datetime
import json # <-- เพิ่มการ import โมดูล json

# --- การตั้งค่า ---
# API สำหรับอันดับโลกหญิง (ดึงมา 50 อันดับแรก)
API_URL = "https://en.volleyballworld.com/api/v1/worldranking/volleyball/0/0/50"

# --- การตั้งค่าไฟล์และโฟลเดอร์ ---
CSV_FILE_PATH = "vbw_world_ranking_women_summary.csv"
JSON_OUTPUT_DIR = "raw_json_data" # โฟลเดอร์สำหรับเก็บไฟล์ JSON

HEADERS = {
    'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0.0.0 Safari/537.36',
}

def scrape_vbw_ranking():
    """
    ฟังก์ชันสำหรับดึงข้อมูลจาก API และบันทึกเป็น 2 รูปแบบ:
    1. ไฟล์ JSON (ข้อมูลดิบทั้งหมด)
    2. ไฟล์ CSV (ข้อมูลสรุป)
    """
    print(f"[{datetime.now().strftime('%Y-%m-%d %H:%M:%S')}] Starting scrape job...")
    
    try:
        print(f"Requesting data from API: {API_URL}")
        response = requests.get(API_URL, headers=HEADERS)
        response.raise_for_status() 

        api_data = response.json()

        # --- ส่วนที่ 1: บันทึกข้อมูลดิบเป็นไฟล์ JSON ---
        # สร้างชื่อไฟล์ JSON ตามวันที่ปัจจุบัน
        today_str = datetime.now().strftime('%Y-%m-%d')
        json_filename = f"{today_str}_vbw_ranking_women.json"
        json_file_path = os.path.join(JSON_OUTPUT_DIR, json_filename)
        
        # เขียนไฟล์ JSON (ใช้ indent=4 เพื่อให้อ่านง่าย)
        with open(json_file_path, 'w', encoding='utf-8') as f:
            json.dump(api_data, f, ensure_ascii=False, indent=4)
        print(f"Successfully saved raw data to: {json_file_path}")

        # --- ส่วนที่ 2: ประมวลผลและบันทึกเป็นไฟล์ CSV (เหมือนเดิม) ---
        if 'teams' not in api_data or not isinstance(api_data['teams'], list):
            print("Error: Could not find 'teams' list in the API response.")
            return

        rankings_data = []
        for team_info in api_data['teams']:
            rank = team_info.get('rank')
            team_name = team_info.get('federationName')
            points = team_info.get('points')
            
            if rank is None or team_name is None or points is None:
                continue

            rankings_data.append({
                'Date': today_str,
                'Rank': int(rank),
                'Team Name': team_name,
                'Points': float(points),
            })

        if not rankings_data:
            print("Error: No summary data was extracted from the API response.")
            return

        df_today = pd.DataFrame(rankings_data)
        
        print("\nCSV Data Preview:")
        print(df_today.head())
        
        file_exists = os.path.exists(CSV_FILE_PATH)
        df_today.to_csv(CSV_FILE_PATH, mode='a', header=not file_exists, index=False, encoding='utf-8-sig')

        print(f"\nSuccessfully appended summary data to: {CSV_FILE_PATH}")

    except requests.exceptions.RequestException as e:
        print(f"An error occurred during the request: {e}")
    except Exception as e:
        print(f"An unexpected error occurred: {e}")

# --- ส่วนหลักสำหรับรันโปรแกรม ---
if __name__ == "__main__":
    print("Starting the data scraping script to run once.")
    
    # สร้างโฟลเดอร์สำหรับเก็บ JSON ถ้ายังไม่มี
    os.makedirs(JSON_OUTPUT_DIR, exist_ok=True)
    
    print(f"Summary data will be saved to: {os.path.abspath(CSV_FILE_PATH)}")
    print(f"Raw JSON data will be saved in: {os.path.abspath(JSON_OUTPUT_DIR)}")
    
    scrape_vbw_ranking()
    
    print("\nScript has finished execution.")