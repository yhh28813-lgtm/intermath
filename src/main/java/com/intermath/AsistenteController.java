package com.intermath;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;

/**
 * Asistente de IA de Intermath.
 *
 * Recibe el historial de la conversación desde el widget flotante,
 * lo reenvía a la API de Gemini (Google AI Studio) y devuelve la
 * respuesta al navegador. La API key vive únicamente en el servidor
 * (application.properties / variable de entorno GEMINI_API_KEY),
 * nunca se expone en el HTML ni en el JavaScript del cliente.
 */
@RestController
@RequestMapping("/api/asistente")
public class AsistenteController {

    @Value("${gemini.api.key:}")
    private String apiKey;

    private static final String MODELO = "gemini-3.5-flash-lite";

    private static final String INSTRUCCION_SISTEMA = """
            Eres el asistente virtual de Intermath, una plataforma educativa
            sobre el método de interpolación de Lagrange para estudiantes de
            ingeniería.

            Responde siempre en español, de forma breve, clara y amable,
            como un profesor auxiliar. Ayuda con dudas sobre interpolación,
            el método de Lagrange, matemáticas relacionadas y el uso de la
            calculadora del sitio (número de puntos, valor de X a
            interpolar, cómo leer la gráfica y el procedimiento).

            Si te preguntan algo totalmente ajeno al tema, redirige con
            amabilidad la conversación hacia el contenido de Intermath.
            """;

    private final RestClient restClient = RestClient.create();

    @PostMapping
    public ResponseEntity<Map<String, Object>> preguntar(@RequestBody Map<String, Object> body) {

        if (apiKey == null || apiKey.isBlank()) {
            return ResponseEntity.status(500).body(
                    Map.of("error", "El asistente no está configurado todavía (falta la API key de Gemini).")
            );
        }

        Object mensajesRaw = body.get("mensajes");
        if (!(mensajesRaw instanceof List<?> listaMensajes) || listaMensajes.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Escribe una pregunta."));
        }

        List<Map<String, Object>> contenidos = new ArrayList<>();
        for (Object item : listaMensajes) {
            if (!(item instanceof Map<?, ?> mensaje)) {
                continue;
            }
            String rol = String.valueOf(mensaje.get("rol"));
            String texto = String.valueOf(mensaje.get("texto"));

            contenidos.add(Map.of(
                    "role", "user".equals(rol) ? "user" : "model",
                    "parts", List.of(Map.of("text", texto))
            ));
        }

        if (contenidos.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Escribe una pregunta."));
        }

        Map<String, Object> payload = Map.of(
                "system_instruction", Map.of("parts", List.of(Map.of("text", INSTRUCCION_SISTEMA))),
                "contents", contenidos
        );

        String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                + MODELO + ":generateContent";

        try {
            @SuppressWarnings("unchecked")
            Map<String, Object> respuestaGemini = restClient.post()
                    .uri(url)
                    .header("x-goog-api-key", apiKey)
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(payload)
                    .retrieve()
                    .body(Map.class);

            String texto = extraerTexto(respuestaGemini);

            if (texto == null || texto.isBlank()) {
                return ResponseEntity.status(502).body(
                        Map.of("error", "El asistente no pudo generar una respuesta. Intenta de nuevo.")
                );
            }

            return ResponseEntity.ok(Map.of("respuesta", texto));

        } catch (Exception e) {
            System.err.println("Error llamando a Gemini: " + e.getMessage());
            return ResponseEntity.status(502).body(
                    Map.of("error", "No se pudo contactar al asistente. Revisa tu conexión e intenta de nuevo.")
            );
        }
    }

    @SuppressWarnings("unchecked")
    private String extraerTexto(Map<String, Object> respuesta) {
        try {
            List<Map<String, Object>> candidatos = (List<Map<String, Object>>) respuesta.get("candidates");
            Map<String, Object> primerCandidato = candidatos.get(0);
            Map<String, Object> contenido = (Map<String, Object>) primerCandidato.get("content");
            List<Map<String, Object>> partes = (List<Map<String, Object>>) contenido.get("parts");
            Object texto = partes.get(0).get("text");
            return texto == null ? null : texto.toString();
        } catch (Exception e) {
            return null;
        }
    }
}
