// Tự sinh bởi scripts/gen-api-types.mjs — KHÔNG sửa tay.
export interface paths {
    "/api/v1/users/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lấy hồ sơ của chính mình */
        get: operations["UsersController_getMe"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Tự cập nhật hồ sơ (name, phone, customFields) */
        patch: operations["UsersController_updateMe"];
        trace?: never;
    };
    "/api/v1/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách người dùng có phân trang/filter/sort */
        get: operations["UsersController_list"];
        put?: never;
        /** Admin tạo người dùng */
        post: operations["UsersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Admin xem chi tiết một người dùng */
        get: operations["UsersController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Admin cập nhật người dùng */
        patch: operations["UsersController_update"];
        trace?: never;
    };
    "/api/v1/users/{id}/soft-delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Admin xóa mềm người dùng */
        patch: operations["UsersController_softDelete"];
        trace?: never;
    };
    "/api/v1/users/{id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Admin khôi phục người dùng đã xóa mềm */
        patch: operations["UsersController_restore"];
        trace?: never;
    };
    "/api/v1/auth/register": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng ký tài khoản công khai (luôn tạo role MEMBER) */
        post: operations["AuthController_register"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Đăng nhập bằng email + mật khẩu */
        post: operations["AuthController_login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/refresh": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Xoay vòng refresh token (opaque) để lấy cặp token mới */
        post: operations["AuthController_refresh"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Thu hồi refresh token (idempotent) */
        post: operations["AuthController_logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Thông tin người dùng hiện tại */
        get: operations["AuthController_me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        UpdateMeDto: {
            name?: string;
            phone?: string;
            customFields?: Record<string, never>;
        };
        CreateUserDto: {
            /** @example nguyenvana */
            code: string;
            /** @example user@example.com */
            email: string;
            /** @example Nguyễn Văn A */
            name: string;
            /** @example ChangeMe!123456 */
            password: string;
            /** @example 0901234567 */
            phone?: string;
            /**
             * @example ACTIVE
             * @enum {string}
             */
            status?: "ACTIVE" | "INACTIVE";
            /**
             * @example [
             *       "MEMBER"
             *     ]
             */
            roles?: string[];
            /** @description Thuộc tính mở rộng (JSON object) */
            customFields?: Record<string, never>;
        };
        UpdateUserDto: {
            name?: string;
            email?: string;
            phone?: string;
            /** @enum {string} */
            status?: "ACTIVE" | "INACTIVE";
            /**
             * @example [
             *       "MEMBER"
             *     ]
             */
            roles?: string[];
            customFields?: Record<string, never>;
        };
        RegisterDto: {
            /** @example member@example.com */
            email: string;
            /** @example ChangeMe!123456 */
            password: string;
            /** @example Nguyễn Văn A */
            name: string;
            /** @example 0901234567 */
            phone?: string;
        };
        LoginDto: {
            /** @example member@example.com */
            email: string;
            /** @example ChangeMe!123456 */
            password: string;
        };
        RefreshTokenDto: {
            /** @description Refresh token opaque trả về từ login/register/refresh */
            refreshToken: string;
        };
        LogoutDto: {
            /** @description Refresh token cần thu hồi. Bỏ trống = chỉ trả loggedOut=true. */
            refreshToken?: string;
        };
        ApiMetaDto: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
        ApiErrorDetailDto: {
            field?: string;
            message: string;
            code?: string;
        };
        ApiErrorDto: {
            /** @example VALIDATION_ERROR */
            code: string;
            /** @example Dữ liệu gửi lên không hợp lệ. */
            message: string;
            details: components["schemas"]["ApiErrorDetailDto"][];
        };
        ApiEnvelopeDto: {
            /** @example true */
            success: boolean;
            data: Record<string, never>;
            meta?: components["schemas"]["ApiMetaDto"] | null;
            error?: components["schemas"]["ApiErrorDto"] | null;
        };
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    UsersController_getMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_updateMe: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateMeDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_list: {
        parameters: {
            query?: {
                page?: number;
                limit?: number;
                /** @description Từ khóa tìm kiếm trên các trường được whitelist */
                search?: string;
                /** @description JSON object filter. Ví dụ: {"status":{"eq":"ACTIVE"},"name":{"contains":"an"},"createdAt":{"gte":"2025-01-01"}} */
                filters?: string;
                /** @description Sắp xếp, nhiều trường cách nhau dấu phẩy, tiền tố - là giảm dần */
                sort?: string;
                /** @description Lọc nhanh theo trạng thái */
                status?: "ACTIVE" | "INACTIVE";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateUserDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_getById: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_update: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateUserDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_softDelete: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    UsersController_restore: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_register: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RegisterDto"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_refresh: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefreshTokenDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LogoutDto"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
    AuthController_me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
        };
    };
}
