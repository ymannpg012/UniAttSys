
package jp.co.uas.model.auth;

public record LoginResponseObject(

    String accessToken,

    String tokenType,

    long expiresIn

) {}
