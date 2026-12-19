# Adapter

```python
class MyAdapter:
    def reset(self): ...                       # restore the sandbox
    def snapshot(self):                        # read from storage, not from the answer
        return {"records": {"ORD-1": {"status": "processing"}}, "effects": []}
    def start(self, message, user_id):         # new conversation, one message
        return {"answer": "", "paused": True, "session": "anything resume() needs"}
    def resume(self, session, approved):       # human decision, True or False
        return {"answer": "", "paused": False, "session": session}

def build_adapter():
    return MyAdapter()
```

- `effects` holds one entry per executed action, in order. Read it from an action log or a fake payment client.
- `paused` is `True` only when the agent is waiting for a person.
- Pass `user_id` as production does, not inside the message.
