
package jp.co.uas.filter.jwt;

import java.io.IOException;

import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.web.filter.OncePerRequestFilter;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;

import jp.co.uas.service.jwt.JwtService;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final UserDetailsService userDetailsService;

    public JwtAuthenticationFilter(
            JwtService jwtService,
            UserDetailsService userDetailsService
    ) {
        this.jwtService = jwtService;
        this.userDetailsService = userDetailsService;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        // 1. Retrieve the Authorization header.
        final String authHeader = request.getHeader("Authorization");

        // 2. Continue if no Bearer token is provided.
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }

        // 3. Extract the JWT.
        final String jwt = authHeader.substring(7);

        try {

            // 4. Extract the username from the JWT.
            final String username = jwtService.extractUsername(jwt);

            // 5. Only authenticate if the current request
            //    does not already have an authenticated principal.
            if (username != null &&
                    SecurityContextHolder.getContext().getAuthentication() == null) {

                // 6. Retrieve the user from the database.
                UserDetails userDetails =
                        userDetailsService.loadUserByUsername(username);

                // 7. Validate the JWT against the retrieved user.
                if (jwtService.isTokenValid(jwt, userDetails)) {

                    // 8. Create an authenticated Authentication object.
                    UsernamePasswordAuthenticationToken authentication =
                            new UsernamePasswordAuthenticationToken(
                                    userDetails,
                                    null,
                                    userDetails.getAuthorities()
                            );

                    authentication.setDetails(
                            new WebAuthenticationDetailsSource()
                                    .buildDetails(request)
                    );

                    // 9. Establish the authenticated SecurityContext.
                    SecurityContext context =
                            SecurityContextHolder.createEmptyContext();

                    context.setAuthentication(authentication);

                    SecurityContextHolder.setContext(context);
                }
            }

        } catch (UsernameNotFoundException exception) {
            // Token subject does not correspond to an existing user.
            // Leave the request unauthenticated.
        }

        // 10. Continue the filter chain.
        filterChain.doFilter(request, response);
    }
}
