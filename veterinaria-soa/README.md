# VetSOA — Sistema de Gestión Veterinaria

Proyecto desarrollado para el curso **Arquitectura Orientada al Servicio (SOA)**.

---

## Stack tecnológico

| Capa | Tecnología |
|---|---|
| Frontend | React 18 + TypeScript + React Router v6 |
| Backend | Spring Boot 3.2 + Java 17 |
| Persistencia | Spring Data JPA + Hibernate |
| Base de datos | MySQL 8 |
| HTTP Client | Axios |

---

## Estructura del proyecto

```
veterinaria-soa/
├── backend/
│   ├── pom.xml
│   └── src/main/java/com/veterinaria/
│       ├── VeterinariaApplication.java
│       ├── config/
│       │   ├── CorsConfig.java
│       │   └── GlobalExceptionHandler.java
│       ├── model/
│       │   ├── Cliente.java
│       │   ├── Mascota.java
│       │   ├── Cita.java
│       │   ├── HistorialMedico.java
│       │   └── Factura.java
│       ├── repository/
│       │   ├── ClienteRepository.java
│       │   ├── MascotaRepository.java
│       │   ├── CitaRepository.java
│       │   ├── HistorialMedicoRepository.java
│       │   └── FacturaRepository.java
│       ├── service/
│       │   ├── ClienteService.java        ← interfaces
│       │   ├── MascotaService.java
│       │   ├── CitaService.java
│       │   ├── HistorialMedicoService.java
│       │   ├── FacturaService.java
│       │   └── impl/
│       │       ├── ClienteServiceImpl.java ← lógica de negocio
│       │       ├── MascotaServiceImpl.java
│       │       ├── CitaServiceImpl.java
│       │       ├── HistorialMedicoServiceImpl.java
│       │       └── FacturaServiceImpl.java
│       └── controller/
│           ├── ClienteController.java
│           ├── MascotaController.java
│           ├── CitaController.java
│           ├── HistorialMedicoController.java
│           └── FacturaController.java
│
└── frontend/
    ├── package.json
    └── src/
        ├── index.tsx
        ├── App.tsx
        ├── App.css
        ├── types/
        │   └── index.ts
        ├── services/
        │   ├── api.ts
        │   └── index.ts
        └── pages/
            ├── ClientesPage.tsx
            ├── MascotasPage.tsx
            ├── CitasPage.tsx
            ├── HistorialPage.tsx
            └── FacturasPage.tsx
```

---

## Endpoints REST

### Clientes
| Método | URL | Descripción |
|---|---|---|
| GET | `/api/clientes` | Listar todos / buscar por nombre |
| GET | `/api/clientes/{id}` | Obtener por ID |
| POST | `/api/clientes` | Crear cliente |
| PUT | `/api/clientes/{id}` | Actualizar cliente |
| DELETE | `/api/clientes/{id}` | Eliminar cliente |

### Mascotas
| Método | URL | Descripción |
|---|---|---|
| GET | `/api/mascotas` | Listar / filtrar por clienteId o nombre |
| GET | `/api/mascotas/{id}` | Obtener por ID |
| POST | `/api/mascotas` | Crear mascota |
| PUT | `/api/mascotas/{id}` | Actualizar mascota |
| DELETE | `/api/mascotas/{id}` | Eliminar mascota |

### Citas
| Método | URL | Descripción |
|---|---|---|
| GET | `/api/citas` | Listar / filtrar por mascotaId o estado |
| GET | `/api/citas/{id}` | Obtener por ID |
| POST | `/api/citas` | Crear cita (estado inicial: PENDIENTE) |
| PUT | `/api/citas/{id}` | Actualizar datos de la cita |
| PATCH | `/api/citas/{id}/estado?estado=CONFIRMADA` | Cambiar estado |
| DELETE | `/api/citas/{id}` | Eliminar cita |

### Historial Médico
| Método | URL | Descripción |
|---|---|---|
| GET | `/api/historiales?mascotaId=1` | Historial de una mascota |
| GET | `/api/historiales/{id}` | Obtener registro por ID |
| POST | `/api/historiales` | Crear registro médico |
| PUT | `/api/historiales/{id}` | Actualizar registro |
| DELETE | `/api/historiales/{id}` | Eliminar registro |

### Facturas
| Método | URL | Descripción |
|---|---|---|
| GET | `/api/facturas` | Listar / filtrar por clienteId o estado |
| GET | `/api/facturas/{id}` | Obtener por ID |
| POST | `/api/facturas` | Crear factura (IGV calculado automáticamente) |
| PATCH | `/api/facturas/{id}/estado?estado=PAGADA` | Cambiar estado de pago |
| DELETE | `/api/facturas/{id}` | Eliminar factura |

---

## Instrucciones de instalación

### 1. Base de datos MySQL
```sql
CREATE DATABASE veterinaria_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### 2. Backend (Spring Boot)
```bash
cd backend

# Editar credenciales en:
# src/main/resources/application.properties

mvn spring-boot:run
# Servidor en: http://localhost:8080
```

### 3. Frontend (React)
```bash
cd frontend
npm install
npm start
# App en: http://localhost:3000
```

---

## Principios SOA aplicados

- **Contrato estandarizado**: todos los servicios exponen APIs RESTful con JSON.
- **Bajo acoplamiento**: cada servicio (Cliente, Mascota, Cita, Historial, Factura) es independiente con su propia interfaz e implementación.
- **Abstracción**: el frontend solo conoce los endpoints REST, no la lógica interna.
- **Reusabilidad**: `ClienteService` es consumido por `MascotaService`, `CitaService` y `FacturaService`.
- **Composición**: la factura orquesta datos de Cliente y Cita sin acoplar directamente sus repositorios.
