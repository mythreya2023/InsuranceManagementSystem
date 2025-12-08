The 7 Services in Simple Terms:
Users Service - Manages people (customers, agents, admins)
Policy Service - Manages insurance policies (like car insurance, health insurance)
PolicyAssign Service - Assigns policies to customers
Claims Service - Handles when customers make claims
Notification Service - Sends messages/notifications
Dashboard Service - Shows statistics and reports
API Gateway - The "front door" that routes requests


 🎯 **Step 2: Understanding the Project Structure**

Let me show you how the project is organized:


PolizenIms/
├── Eureka/           # Service Discovery (Port 8761)
├── ApiGateWay/       # API Gateway (Port 8080)
├── Users/           # User Management (Port 8091)
├── Policy/          # Policy Management (Port 8092)
├── PolicyAssign/    # Policy Assignment (Port 8093)
├── Claims/          # Claims Processing (Port 8094)
├── Notification/    # Notifications (Port 8095)
└── Dashboard/       # Analytics (Port 8096)
```

 Key Point:
Each service is a **separate Spring Boot application** that can run independently, but they work together to form the complete system.

 **The Flow:**
1. **Frontend** → **API Gateway** → **Specific Service**
2. **Services** talk to each other using **Feign clients**
3. **Eureka** helps services find each other


-----------------------------------

1. @Entity - What's happening here?
What it does: Tells Hibernate "this class represents a database table"
Behind the scenes: Hibernate creates a mapping between this Java class and a database table
Why important: Without this, Hibernate won't know this class should be persisted

2. @Table(name = "users") - Why specify the name?
Default behavior: Without this, Hibernate would create a table named "User" (class name)
Best practice: Use plural, lowercase names for tables
Database convention: users is more readable than User

----------------------------------
eureka Service Configuration:
register-with-eureka=false - Eureka server doesn't register with itself
fetch-registry=false - Eureka server doesn't need to discover other services


---------------------------------------
Users Service Configuration:
eureka.client.service-url.defaultZone=http://localhost:8761/eureka/
Service starts up
Registers itself with Eureka at localhost:8761
Eureka keeps track of all healthy services
Other services can find this service through Eureka

---------------------------------------
     5.1 What API Gateway Does
API Gateway is like a smart receptionist:
Single entry point for all client requests
Routes requests to the correct microservice
Load balances between multiple instances
Handles cross-cutting concerns (security, logging, rate limiting)

📁 Users Service Structure:
├── 🎯 UsersApplication.java     # Main entry point
├── 📊 entity/                   # Database models
├── 🗃️ repository/               # Database access layer
├── 🔧 service/                  # Business logic layer
├── 🌐 controller/               # REST API endpoints
├── 📦 dto/                      # Data transfer objects
├── 🔒 security/                 # JWT & authentication
├── ⚙️ config/                   # Configuration classes
├── 🔗 client/                   # Feign clients (call other services)
└── 📋 enums/                    # Constants & enums


┌─────────────────────────────────────────────────────────────────┐
│                    USERS SERVICE SECURITY                      │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│  1. JwtUtil.java                                               │
│     ├── generateToken() - Creates JWT tokens                   │
│     ├── getSubject() - Extracts user email                     │
│     ├── isTokenValid() - Validates token                       │
│     └── getAllClaims() - Parses token claims                   │
│                                                                 │
│  2. CustomUserDetailsService.java                              │
│     ├── loadUserByUsername() - Loads user from database        │
│     ├── Converts User entity → Spring Security UserDetails     │
│     └── Creates authorities: "ROLE_CUSTOMER", "ROLE_AGENT"     │
│                                                                 │
│  3. JwtAuthenticationFilter.java                               │
│     ├── parseJwt() - Extracts token from Authorization header  │
│     ├── Validates token using JwtUtil                          │
│     ├── Loads user details using CustomUserDetailsService      │
│     └── Sets SecurityContext for authenticated user            │
│                                                                 │
│  4. RestAuthenticationEntryPoint.java                          │
│     └── Handles 401 Unauthorized (authentication failures)     │
│                                                                 │
│  5. RestAccessDeniedHandler.java                               │
│     └── Handles 403 Forbidden (authorization failures)         │
│                                                                 │
│  6. SecurityConfig.java                                         │
│     ├── Configures security filter chain                       │
│     ├── Sets up password encoding (BCrypt)                     │
│     ├── Configures CORS for frontend                           │
│     └── Defines public vs protected endpoints                  │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘

POST /auth/login
├── SecurityConfig: permitAll() → No authentication needed
├── AuthController.login()
│   ├── Find user in database
│   ├── Verify password with BCrypt
│   └── Generate JWT token with JwtUtil
└── Return: {"token": "eyJ...", "user": {...}}


GET /users/profile
Headers: Authorization: Bearer eyJ...

├── SecurityConfig: authenticated() → Authentication required
├── JwtAuthenticationFilter.doFilterInternal()
│   ├── parseJwt() → Extract token from header
│   ├── jwtUtil.getSubject() → Get email from token
│   ├── userDetailsService.loadUserByUsername() → Load user from DB
│   ├── jwtUtil.isTokenValid() → Validate token
│   └── SecurityContextHolder.setAuthentication() → Set user context
├── Continue to UserController.getProfile()
└── Return user profile data

GET /users/profile
(No Authorization header)
├── JwtAuthenticationFilter → No token found
├── Continue without authentication
├── SecurityConfig → Requires authentication
└── RestAuthenticationEntryPoint → 401 {"error":"Unauthorized"}

GET /users/profile  
Headers: Authorization: Bearer invalid_token
├── JwtAuthenticationFilter
│   ├── parseJwt() → Extract "invalid_token"
│   ├── jwtUtil.getSubject() → Throws exception
│   └── Continue without authentication
├── SecurityConfig → Requires authentication  
└── RestAuthenticationEntryPoint → 401 {"error":"Unauthorized"}


GET /admin/delete-users
Headers: Authorization: Bearer valid_customer_token
├── JwtAuthenticationFilter → Sets ROLE_CUSTOMER authentication
├── Continue to controller
├── Controller → Requires ROLE_ADMIN
└── RestAccessDeniedHandler → 403 {"error":"Forbidden"}


📁 Users Service - COMPLETE STRUCTURE:
├── 🎯 UsersApplication.java     # Main entry point
├── 📊 entity/                   
│   └── User.java               # Database model
├── 🗃️ repository/               
│   └── UserRepository.java     # Database access
├── 🔧 service/                  
│   ├── UserService.java        # Business logic interface
│   └── UserServiceImpl.java    # Business logic implementation
├── 🌐 controller/               
│   ├── UserController.java     # REST API endpoints
│   ├── AuthController.java     # Login/signup endpoints
│   └── EnumController.java     # Enum endpoints for other services
├── 📦 dto/                      
│   ├── UserRequestDTO.java     # Input data transfer objects
│   ├── UserResponseDTO.java    # Output data transfer objects
│   ├── AuthRequest.java        # Login request
│   ├── AuthResponse.java       # Login response
│   ├── SignupRequest.java      # Signup request
│   └── NotificationDTO.java    # Notification data
├── 🔒 security/                 
│   ├── JwtUtil.java            # JWT token operations
│   ├── CustomUserDetailsService.java  # User loading for Spring Security
│   ├── JwtAuthenticationFilter.java   # JWT validation filter
│   ├── RestAuthenticationEntryPoint.java  # 401 error handler
│   └── RestAccessDeniedHandler.java       # 403 error handler
├── ⚙️ config/                   
│   ├── SecurityConfig.java     # Security configuration
│   └── FeignAuthConfig.java    # Token forwarding for Feign clients
├── 🔗 client/                   
│   └── NotificationClient.java # Calls Notification service
└── 📋 enums/                    
    └── UserRole.java           # ADMIN, AGENT, CUSTOMER


Users/
├── pom.xml                    # Maven configuration
├── src/main/java/com/Polizen/Users/
│   ├── UsersApplication.java  # Main Spring Boot application
│   ├── config/               # Configuration classes
│   ├── controller/           # REST endpoints
│   ├── dto/                  # Data Transfer Objects
│   ├── entity/               # JPA entities
│   ├── enums/                # Enum definitions
│   ├── repository/           # Data access layer
│   ├── security/             # Security configuration
│   └── service/              # Business logic
└── src/main/resources/
    └── application.properties # Application configuration




-------------------------------------------------------------------------------------------------
Your Users service has these security components:

SecurityConfig.java - Main security rules
JwtUtil.java - Creates and validates JWT tokens
JwtAuthenticationFilter.java - Checks every request for valid token
CustomUserDetailsService.java - Loads user from database
RestAuthenticationEntryPoint.java - Handles unauthorized access
RestAccessDeniedHandler.java - Handles forbidden access


What is JWT?
Think of JWT like a digital passport:

When you login successfully, server gives you a JWT token
You carry this token with every request (like showing passport at airport)
Server checks the token to verify who you are

eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQGVtYWlsLmNvbSJ9.signature
    HEADER           PAYLOAD              SIGNATURE

User info: "email: john@email.com, role: CUSTOMER"
Secret key: "MyBankOfficialStamp123"
Result: Creates a special "stamp" (signature) on the user info
Final JWT: user_info + stamp_signature

// Your data
Header: {"alg":"HS256","typ":"JWT"}
Payload: {"sub":"user@email.com","exp":1234567890}
// Secret key signs this data
Secret: "change-this-in-prod-32-characters-minimum-please-1234"
// Creates signature
Signature: "abc123xyz789..." (mathematical result)
// Final JWT token
eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJ1c2VyQGVtYWlsLmNvbSJ9.abc123xyz789


-----------------------------

String subject = The main identifier (usually email like "mailto:john@email.com")
Date now = new Date() = Current timestamp (when token was created)
Date expiryDate = new Date(now.getTime() + jwtExpirationMs) = When token expires (current time + 1 hour)
Jwts.builder() = Starts building the JWT token
.setSubject(subject) = Sets who this token belongs to
.setIssuedAt(now) = Sets when token was created
.setExpiration(expiryDate) = Sets when token expires
.signWith(getSigningKey(), SignatureAlgorithm.HS256) = THIS IS THE RUBBER STAMP!
.compact() = Converts everything into final JWT string

