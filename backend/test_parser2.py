import sys
sys.stdout.reconfigure(encoding="utf-8")

from app.services.request_parser import RequestParser
from app.services.ollama_provider import OllamaProvider
from datetime import date

parser = RequestParser()
llm = OllamaProvider()
print(f"Ollama available: {llm.is_healthy()}")
print()

today = date.today()

# Test with Ollama if available
if llm.is_healthy():
    print("Testing with LLM...")
    tests = [
        ("I want a lab for 10 students", "English"),
        ("Je veux un amphitheatre pour 60 etudiants", "French"),
        ("اريد مختبر ل 10 طلاب", "Arabic"),
        ("I need a room with a projector for 25 students", "Materials"),
    ]
    for text, label in tests:
        print(f"{label}: {text}")
        result = parser.parse(text, today)
        print(f"  student_count: {result.student_count}")
        print(f"  room_type: {result.room_type}")
        print(f"  required_equipment: {result.required_equipment}")
        print()
else:
    print("Ollama not available, testing deterministic only...")
    tests = [
        ("I want a lab for 10 students", "English"),
        ("Je veux un amphitheatre pour 60 etudiants", "French"),
        ("اريد مختبر ل 10 طلاب", "Arabic"),
        ("I need a room with a projector for 25 students", "Materials"),
    ]
    for text, label in tests:
        print(f"{label}: {text}")
        result = parser.parse(text, today)
        print(f"  student_count: {result.student_count}")
        print(f"  room_type: {result.room_type}")
        print(f"  required_equipment: {result.required_equipment}")
        print()