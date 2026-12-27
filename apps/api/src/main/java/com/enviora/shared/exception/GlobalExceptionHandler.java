package com.enviora.shared.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.time.Instant;
import java.util.stream.Collectors;

/**
 * Converts exceptions to {@link ErrorResponse}. The parent class maps Spring MVC exceptions
 * (malformed JSON, wrong method, bad path variable, unknown route) to their correct status.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(ApiException.class)
    public ResponseEntity<ErrorResponse> handleApiException(ApiException ex) {
        log.warn("API exception [{}]: {}", ex.getStatus(), ex.getMessage());
        return new ResponseEntity<>(errorBody(ex.getStatus(), ex.getMessage()), ex.getStatus());
    }

    /**
     * Rethrown so Spring Security's filter chain decides between 401 and 403.
     */
    @ExceptionHandler({AuthenticationException.class, AccessDeniedException.class})
    public void rethrowSecurityException(RuntimeException ex) {
        throw ex;
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> handleGenericException(Exception ex) {
        log.error("Unhandled exception occurred: ", ex);
        HttpStatus status = HttpStatus.INTERNAL_SERVER_ERROR;
        return new ResponseEntity<>(errorBody(status, defaultMessage(status)), status);
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex,
                                                                  HttpHeaders headers,
                                                                  HttpStatusCode status,
                                                                  WebRequest request) {
        String errorMessage = ex.getBindingResult().getFieldErrors().stream()
                .map(FieldError::getDefaultMessage)
                .collect(Collectors.joining("; "));

        String message = errorMessage.isEmpty() ? "Validation error" : errorMessage;
        return handleExceptionInternal(ex, errorBody(HttpStatus.BAD_REQUEST, message), headers, status, request);
    }

    /**
     * Every Spring MVC exception passes through here. Exception messages can quote the request
     * (including passwords), so only the exception type is logged and clients get a fixed message.
     */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex,
                                                             Object body,
                                                             HttpHeaders headers,
                                                             HttpStatusCode statusCode,
                                                             WebRequest request) {
        HttpStatus status = HttpStatus.valueOf(statusCode.value());

        if (status.is5xxServerError()) {
            log.error("Request failed [{}]: ", status, ex);
        } else {
            log.warn("Request rejected [{}]: {}", status, ex.getClass().getSimpleName());
        }

        Object safeBody = body instanceof ErrorResponse ? body : errorBody(status, defaultMessage(status));
        return super.handleExceptionInternal(ex, safeBody, headers, statusCode, request);
    }

    private static String defaultMessage(HttpStatus status) {
        return switch (status) {
            case BAD_REQUEST -> "The request is malformed or contains invalid values";
            case NOT_FOUND -> "The requested resource was not found";
            case METHOD_NOT_ALLOWED -> "This HTTP method is not supported for the requested resource";
            case UNSUPPORTED_MEDIA_TYPE -> "The request content type is not supported";
            default -> status.is5xxServerError()
                    ? "An unexpected error occurred. Please try again later."
                    : status.getReasonPhrase();
        };
    }

    private static ErrorResponse errorBody(HttpStatus status, String message) {
        return ErrorResponse.builder()
                .success(false)
                .message(message)
                .error(status.getReasonPhrase())
                .status(status.value())
                .timestamp(Instant.now())
                .build();
    }
}
