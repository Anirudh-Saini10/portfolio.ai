"""
Sync the Supabase vector table with the twin's notes in app/knowledge.py.
Run: python seed.py  (needs SUPABASE_URL, SUPABASE_KEY as the service-role key, and OPENROUTER_API_KEY)

The backend runs the same sync on every startup, so this is only for doing it by hand.
"""
import os

os.environ["KB_SYNC"] = "0"  # stop the import from starting its own sync in the background

from app.main import sync_knowledge  # noqa: E402

if __name__ == "__main__":
    sync_knowledge()
