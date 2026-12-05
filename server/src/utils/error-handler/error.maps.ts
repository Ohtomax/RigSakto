export const AUTH_ERROR_MAP: Record<string, { status: number }> = {
    EMAIL_ALREADY_IN_USE:                            { status: 409 },
    USER_NOT_FOUND:                                  { status: 404 },
    ADMIN_CANNOT_BE_RESTRICTED:                      { status: 403 },
    USER_NOT_FOUND_FAILED_TO_SEND_FORGET_PASSWORD:   { status: 404 },
    USER_NOT_FOUND_FAILED_TO_SEND_VERIFCATION_EMAIL: { status: 404 },
    USER_ALREADY_VERIFIED:                           { status: 409 },
    USER_EMAIL_DOES_NOT_EXIST:                       { status: 404 },
};



