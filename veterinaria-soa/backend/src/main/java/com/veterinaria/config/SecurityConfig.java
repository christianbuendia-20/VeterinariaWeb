package com.veterinaria.config;

import com.veterinaria.security.JwtAuthenticationFilter;
import com.veterinaria.security.UserDetailsServiceImpl;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.*;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final UserDetailsServiceImpl userDetailsService;
    private final JwtAuthenticationFilter jwtFilter;

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder(10);
    }

    @Bean
    public DaoAuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider();
        provider.setUserDetailsService(userDetailsService);
        provider.setPasswordEncoder(passwordEncoder());
        return provider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config)
            throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(sm -> sm.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth

                // ── Endpoints públicos ────────────────────────────────
                .requestMatchers("/api/auth/**").permitAll()

                // ── Clientes ──────────────────────────────────────────
                .requestMatchers(HttpMethod.GET,    "/api/clientes/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.POST,   "/api/clientes/**").hasAnyRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/clientes/**").hasAnyRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/clientes/**").hasRole("ADMIN")

                // ── Mascotas ──────────────────────────────────────────
                .requestMatchers(HttpMethod.GET,    "/api/mascotas/**").hasAnyRole("ADMIN", "VETERINARIO", "CLIENTE")
                .requestMatchers(HttpMethod.POST,   "/api/mascotas/**").hasAnyRole("ADMIN")
                .requestMatchers(HttpMethod.PUT,    "/api/mascotas/**").hasAnyRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/mascotas/**").hasRole("ADMIN")

                // ── Citas ─────────────────────────────────────────────
                .requestMatchers(HttpMethod.GET,    "/api/citas/**").hasAnyRole("ADMIN", "VETERINARIO", "CLIENTE")
                .requestMatchers(HttpMethod.POST,   "/api/citas/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.PUT,    "/api/citas/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.PATCH,  "/api/citas/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.DELETE, "/api/citas/**").hasRole("ADMIN")

                // ── Historial médico ──────────────────────────────────
                .requestMatchers(HttpMethod.GET,    "/api/historiales/**").hasAnyRole("ADMIN", "VETERINARIO", "CLIENTE")
                .requestMatchers(HttpMethod.POST,   "/api/historiales/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.PUT,    "/api/historiales/**").hasAnyRole("ADMIN", "VETERINARIO")
                .requestMatchers(HttpMethod.DELETE, "/api/historiales/**").hasRole("ADMIN")

                // ── Facturas ──────────────────────────────────────────
                .requestMatchers(HttpMethod.GET,    "/api/facturas/**").hasAnyRole("ADMIN", "CLIENTE")
                .requestMatchers(HttpMethod.POST,   "/api/facturas/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.PATCH,  "/api/facturas/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.DELETE, "/api/facturas/**").hasRole("ADMIN")

                // ── Usuarios (solo ADMIN) ─────────────────────────────
                .requestMatchers("/api/usuarios/**").hasRole("ADMIN")

                // Cualquier otra ruta requiere autenticación
                .anyRequest().authenticated()
            )
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }
}
