"""Create tables (if missing), seed base data, and load CSV question banks.

Safe to run repeatedly: existing topics/questions are skipped.
"""
import csv
import glob
import os
import time
from sqlalchemy.exc import OperationalError
from app import create_app
from app.models import db
from app.models.models import Topic, Question
from seed_data import seed_data

EXTRA_TOPICS = {
    'linux': ('Linux', 'Command line, permissions, processes and system administration'),
    'aws': ('AWS', 'Core Amazon Web Services: compute, storage, networking and IAM'),
}

app = create_app()


def load_csv_questions():
    for slug, (name, desc) in EXTRA_TOPICS.items():
        if not Topic.query.filter_by(slug=slug).first():
            db.session.add(Topic(name=name, description=desc, slug=slug))
    db.session.commit()

    folder = os.path.join(os.path.dirname(__file__), 'questions-answers')
    added = 0
    for path in sorted(glob.glob(os.path.join(folder, '*.csv'))):
        with open(path, newline='', encoding='utf-8-sig') as f:
            for row in csv.DictReader(f):
                topic = Topic.query.filter_by(slug=(row.get('topic_slug') or '').strip()).first()
                text = (row.get('question_text') or '').strip()
                if not topic or not text:
                    continue
                if Question.query.filter_by(topic_id=topic.id, question_text=text).first():
                    continue
                options = [(row.get(f'option{i}') or '').strip() for i in range(1, 5)]
                try:
                    correct = int(row['correct_answer'])
                except (KeyError, ValueError):
                    continue
                if not all(options) or not 0 <= correct <= 3:
                    continue
                db.session.add(Question(topic_id=topic.id, question_text=text,
                                        options=options, correct_answer=correct))
                added += 1
    db.session.commit()
    print(f"Loaded {added} new questions from CSV files")


with app.app_context():
    for attempt in range(30):
        try:
            db.create_all()
            break
        except OperationalError:
            print("Waiting for database...")
            time.sleep(2)
    else:
        raise SystemExit("Database not reachable")

    if Topic.query.count() == 0:
        seed_data()
    load_csv_questions()
    print(f"Topics: {Topic.query.count()}, Questions: {Question.query.count()}")
