import sys
sys.stdout.reconfigure(encoding="utf-8")

from app.services.request_parser import RequestParser
from datetime import date

parser = RequestParser()
today = date.today()

tests = [
    ("اريد مختبر ل 10 طلاب", "Arabic: I want a lab for 10 students"),
    ("I want a lab for 10 students", "English: I want a lab for 10 students"),
    ("Je veux un amphitheatre pour 60 etudiants", "French: I want an amphitheatre for 60 students"),
    ("I need a room with a projector for 25 students", "Materials: projector for 25 students"),
    ("أريد قاعة ل 30 طالب مع جهاز عرض", "Arabic: I want a classroom for 30 students with a projector"),
]

for text, label in tests:
    print(f"{label}:")
    print(f"  Input: {text}")
    result = parser.parse(text, today)
    print(f"  student_count: {result.student_count}")
    print(f"  room_type: {result.room_type}")
    print(f"  required_equipment: {result.required_equipment}")
    print(f"  session_date: {result.session_date}")
    print(f"  start_time: {result.start_time}")
    print(f"  end_time: {result.end_time}")
    print()
