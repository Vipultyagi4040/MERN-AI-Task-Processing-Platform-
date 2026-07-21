import json
import logging
import os
import signal
import time
from datetime import datetime, timezone
from bson import ObjectId
from pymongo import MongoClient, ReturnDocument
from redis import Redis

logging.basicConfig(level=os.getenv('LOG_LEVEL','INFO'), format='%(asctime)s %(levelname)s %(message)s')
MONGO_URI=os.getenv('MONGO_URI','mongodb://localhost:27017/ai_task_platform')
REDIS_URL=os.getenv('REDIS_URL','redis://localhost:6379')
QUEUE_NAME=os.getenv('QUEUE_NAME','ai_tasks')
shutdown=False

def now(): return datetime.now(timezone.utc)
def process(operation, text):
    if operation == 'uppercase': return text.upper()
    if operation == 'lowercase': return text.lower()
    if operation == 'reverse': return text[::-1]
    if operation == 'word_count': return len(text.split())
    raise ValueError(f'Unsupported operation: {operation}')

def append_log(tasks, task_id, message, level='info'):
    tasks.update_one({'_id': task_id}, {'$push': {'logs': {'timestamp': now(), 'level': level, 'message': message}}})

def run():
    mongo=MongoClient(MONGO_URI, serverSelectionTimeoutMS=5000)
    tasks=mongo.get_default_database()['tasks']
    redis=Redis.from_url(REDIS_URL, decode_responses=True, socket_connect_timeout=5)
    mongo.admin.command('ping'); redis.ping()
    logging.info('Worker connected; queue=%s', QUEUE_NAME)
    while not shutdown:
        try:
            item=redis.brpop(QUEUE_NAME, timeout=5)
            if not item: continue
            payload=json.loads(item[1]); task_id=ObjectId(payload['taskId'])
            task=tasks.find_one_and_update(
                {'_id': task_id, 'status': 'pending'},
                {'$set': {'status':'running','startedAt':now()}, '$push': {'logs': {'timestamp':now(),'level':'info','message':'Worker started processing'}}},
                return_document=ReturnDocument.AFTER
            )
            if not task:
                logging.warning('Skipping missing/non-pending task %s', task_id); continue
            try:
                result=process(task['operation'], task['inputText'])
                tasks.update_one({'_id':task_id}, {'$set': {'status':'success','result':result,'completedAt':now(),'error':None}, '$push': {'logs': {'timestamp':now(),'level':'info','message':'Task completed successfully'}}})
            except Exception as exc:
                logging.exception('Task %s failed', task_id)
                tasks.update_one({'_id':task_id}, {'$set': {'status':'failed','error':str(exc),'completedAt':now()}, '$push': {'logs': {'timestamp':now(),'level':'error','message':f'Task failed: {exc}'}}})
        except Exception:
            logging.exception('Worker loop error; reconnecting shortly')
            time.sleep(3)
    mongo.close()

def stop(_sig, _frame):
    global shutdown; shutdown=True
signal.signal(signal.SIGTERM, stop); signal.signal(signal.SIGINT, stop)
if __name__ == '__main__': run()
