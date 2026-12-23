
package jp.co.uas.model.auth;

import jakarta.validation.constraints.NotBlank;

public record LoginRequestObject(

    @NotBlank(message = "Username is required.")
    String username,

    @NotBlank(message = "Password is required.")
    String password

) {}
