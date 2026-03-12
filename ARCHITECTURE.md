# Architecture Documentation - ArvyaX Journal System

## System Design
The system follows a modern decoupled architecture:
- **Frontend**: Next.js (App Router) for a responsive, nature-themed UI.
- **Backend**: Node.js Express server handling API requests and LLM orchestration.
- **Database**: MongoDB (Mongoose) for flexible journal entry storage.
- **AI Integration**: Groq Cloud (Llama 3) for exceptionally fast emotion analysis.

---

## 1. Scaling to 100k Users
To handle 100k users, we would implement:
- **Horizontal Scaling**: Deploy the Express backend inside a Kubernetes cluster or AWS ECS with an Auto Scaling Group.
- **Load Balancing**: Use Nginx or AWS ALB to distribute traffic across multiple backend instances.
- **Database Optimization**: 
  - Add indexes on `userId` and `createdAt` (already implemented in schema).
  - Use MongoDB Atlas with sharding to distribute data across clusters.
  - Implement read-replicas to offload read traffic (GET /api/journal).
- **Asynchronous Processing**: Move LLM analysis to a background worker using a message queue (Redis/BullMQ or RabbitMQ). This prevents long-running LLM calls from blocking the API.

## 2. Reducing LLM Cost
- **Response Caching**: (Implemented) Store LLM results for identical/similar inputs to avoid redundant calls.
- **Model Selection**: Use smaller, faster models (like Gemini 1.5 Flash) for simple tasks and reserve "Pro" models for complex analysis.
- **Batching**: Allow users to analyze multiple entries at once, reducing the overhead of individual prompts.
- **Selective Analysis**: Only trigger LLM analysis on user request or once per session rather than every small text update.

## 3. Caching Repeated Analysis
- **Current Approach**: In-memory caching logic in `llmService.js`.
- **Production Approach**: Use a distributed Redis cache.
  - Generate a hash of the input text as the cache key.
  - Store the JSON result with a TTL (Time-To-Live).
  - Check Redis before calling the Groq API.

## 4. Protecting Sensitive Journal Data
- **Encryption at Rest**: Use MongoDB's built-in encryption or AWS KMS to encrypt the underlying storage.
- **Encryption in Transit**: Enforce HTTPS/TLS for all communication between frontend, backend, and LLM APIs.
- **Data Masking**: PII (Personally Identifiable Information) removal before sending text to the LLM.
- **Access Control**: Implement JWT-based authentication and Role-Based Access Control (RBAC) to ensure users only see their own journal entries.
- **Environment Security**: Sensitive keys (GEMINI_API_KEY, MONGODB_URI) are managed via environment variables and never committed to version control.
