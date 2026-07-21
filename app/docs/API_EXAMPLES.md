# API examples

```bash
curl -X POST http://localhost:8080/api/auth/register -H 'Content-Type: application/json' -d '{"name":"Vipul","email":"vipul@example.com","password":"Password123"}'
```

Use returned token:

```bash
curl -X POST http://localhost:8080/api/tasks -H 'Content-Type: application/json' -H 'Authorization: Bearer TOKEN' -d '{"title":"Count words","inputText":"one two three","operation":"word_count"}'
```
