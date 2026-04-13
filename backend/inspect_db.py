import sqlite3
import os

db_path = 'medichain.db'
if not os.path.exists(db_path):
    print(f"File {db_path} not found.")
else:
    conn = sqlite3.connect(db_path)
    cur = conn.cursor()
    
    print("=== USERS ===")
    cur.execute('SELECT id, email, first_name, last_name, role FROM users')
    for row in cur.fetchall():
        print(row)
        
    print("\n=== CONSULTATIONS ===")
    cur.execute('SELECT id, patient_id, diagnosis FROM consultations')
    for row in cur.fetchall():
        print(row)
        
    print("\n=== DOCUMENTS ===")
    cur.execute('SELECT id, patient_id, title FROM documents')
    for row in cur.fetchall():
        print(row)
        
    conn.close()
