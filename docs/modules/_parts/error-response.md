# Error response

- `error` `ErrorResponse | null` **nullable**: Error information if the operation failed.
  - `message` `string` **guaranteed**: A human-readable description of the error.
  - `statusCode` `number | null` **nullable**: The HTTP status code from the API, or `null` if the
    error is not related to an HTTP request. This field is intended for diagnostic use only and
    should not be relied upon.
  - `type` `string` **guaranteed**: A string identifier for the type of error. This field is
    intended for diagnostic use only and should not be relied upon.
  - `response` `Record<string, unknown> | null` **nullable**: An object containing the response, if
    available. This field may be `null` if no response is available or if the error is not related
    to an HTTP request or if the response is not a JSON object.
