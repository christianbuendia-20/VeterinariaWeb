package com.veterinaria.config;

import com.veterinaria.model.Usuario;
import com.veterinaria.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

/**
 * Crea usuarios por defecto al iniciar la aplicación si no existen.
 * Se ejecuta UNA SOLA VEZ cuando la BD está vacía.
 */
@Component
@RequiredArgsConstructor
@Slf4j
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder   passwordEncoder;

    @Override
    public void run(String... args) {
        crearUsuarioSiNoExiste("admin@smartvet.com",    "admin123",    "Admin",    "Sistema",    Usuario.Rol.ADMIN);
        crearUsuarioSiNoExiste("vet@smartvet.com",      "vet123",      "Carlos",   "Veterinario",Usuario.Rol.VETERINARIO);
        crearUsuarioSiNoExiste("cliente@smartvet.com",  "cliente123",  "Maria",    "Cliente",    Usuario.Rol.CLIENTE);
    }

    private void crearUsuarioSiNoExiste(String email, String pass, String nombre, String apellido, Usuario.Rol rol) {
        if (!usuarioRepository.existsByEmail(email)) {
            Usuario u = Usuario.builder()
                    .email(email)
                    .password(passwordEncoder.encode(pass))
                    .nombre(nombre)
                    .apellido(apellido)
                    .rol(rol)
                    .activo(true)
                    .build();
            usuarioRepository.save(u);
            log.info("Usuario creado → {} [{}]", email, rol);
        }
    }
}
