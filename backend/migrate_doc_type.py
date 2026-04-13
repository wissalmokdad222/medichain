import sqlite3

def migrate():
    try:
        conn = sqlite3.connect('medichain.db')
        cursor = conn.cursor()
        
        # Check if column already exists
        cursor.execute("PRAGMA table_info(documents)")
        columns = [col[1] for col in cursor.fetchall()]
        
        if 'doc_type' not in columns:
            cursor.execute('ALTER TABLE documents ADD COLUMN doc_type TEXT DEFAULT "Autre"')
            conn.commit()
            print("✅ Column 'doc_type' added successfully to documents table.")
        else:
            print("ℹ️  Column 'doc_type' already exists. No changes needed.")
        
        conn.close()
    except Exception as e:
        print(f"❌ Migration error: {e}")

if __name__ == "__main__":
    migrate()
