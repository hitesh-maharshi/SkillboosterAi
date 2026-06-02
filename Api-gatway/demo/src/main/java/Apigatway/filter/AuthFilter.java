package Apigatway.filter;

import org.springframework.cloud.gateway.filter.GatewayFilterChain;
import org.springframework.cloud.gateway.filter.GlobalFilter;
import org.springframework.core.Ordered;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.server.reactive.ServerHttpRequest;
import org.springframework.http.server.reactive.ServerHttpResponse;
import org.springframework.stereotype.Component;
import org.springframework.web.server.ServerWebExchange;
import reactor.core.publisher.Mono;

import java.nio.charset.StandardCharsets;

@Component
public class AuthFilter implements GlobalFilter, Ordered {

    @Override
    public Mono<Void> filter(ServerWebExchange exchange, GatewayFilterChain chain) {
        ServerHttpRequest request = exchange.getRequest();
        String path = request.getURI().getPath();

        // Exclude authentication/validation paths
        if (path.startsWith("/auth/") || path.equals("/auth") || path.startsWith("/login") || path.startsWith("/signup")) {
            return chain.filter(exchange);
        }

        // Check for presence of session/cookie
        boolean hasSessionCookie = request.getCookies().containsKey("JSESSIONID") 
                                || request.getCookies().containsKey("SESSION");
        boolean hasAuthHeader = request.getHeaders().containsKey("Authorization");

        if (!hasSessionCookie && !hasAuthHeader) {
            ServerHttpResponse response = exchange.getResponse();
            response.setStatusCode(HttpStatus.UNAUTHORIZED);
            response.getHeaders().setContentType(MediaType.APPLICATION_JSON);
            
            String errorMessage = "{\"error\": \"requires to login first\"}";
            byte[] bytes = errorMessage.getBytes(StandardCharsets.UTF_8);
            
            return response.writeWith(Mono.just(response.bufferFactory().wrap(bytes)));
        }

        return chain.filter(exchange);
    }

    @Override
    public int getOrder() {
        // High priority to execute before other filters
        return -1;
    }
}
