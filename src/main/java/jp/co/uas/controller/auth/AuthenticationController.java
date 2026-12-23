
package jp.co.uas.controller.auth;

import jakarta.validation.Valid;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import jp.co.uas.model.auth.LoginRequestObject;
import jp.co.uas.model.auth.LoginResponseObject;
import jp.co.uas.service.auth.JwtAuthenticationService;

@RestController
@RequestMapping("/api/auth")
public class AuthenticationController {

    private final JwtAuthenticationService authenticationService;

    public AuthenticationController(
    		JwtAuthenticationService authenticationService
    ) {
        this.authenticationService = authenticationService;
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(
            @Valid @RequestBody LoginRequestObject request
    ) {

        try {

            LoginResponseObject response =
                    authenticationService.authenticate(request);

            return ResponseEntity.ok(response);

        } catch (AuthenticationException exception) {

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body("Invalid username or password.");

        }
    }
}
