package com.veterinaria.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

/**
 * DTO de respuesta al login exitoso — incluye el JWT y datos básicos del usuario
 */
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class LoginResponse {
    private String token;
    private String tipo;       // "Bearer"
    private Long   id;
    private String nombre;
    private String apellido;
    private String email;
    private String rol;
}
