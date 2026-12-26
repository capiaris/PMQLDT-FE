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
        /** Tự cập nhật hồ sơ (fullName, phone) */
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
        /** Admin khóa (xóa mềm) người dùng */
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
        /** Admin khôi phục (mở khóa) người dùng */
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
        /** Đăng ký tài khoản công khai (luôn tạo role VIEWER) */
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
        /** Đăng nhập bằng username + mật khẩu */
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
        /** Làm mới access token bằng refresh token */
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
        /** Thu hồi phiên đăng nhập (idempotent) */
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
    "/api/v1/media-files": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách tệp/ảnh có phân trang/filter/sort */
        get: operations["MediaController_list"];
        put?: never;
        /** Upload ảnh/tệp lên RustFS và lưu metadata vào media_files */
        post: operations["MediaController_upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/media-files/{id}/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tải nội dung tệp (stream binary) */
        get: operations["MediaController_getContent"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/media-files/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết metadata tệp/ảnh */
        get: operations["MediaController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/media-files/{id}/soft-delete": {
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
        /** Xóa mềm tệp/ảnh */
        patch: operations["MediaController_softDelete"];
        trace?: never;
    };
    "/api/v1/media-files/{id}/restore": {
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
        /** Khôi phục tệp/ảnh đã xóa mềm */
        patch: operations["MediaController_restore"];
        trace?: never;
    };
    "/api/v1/areas": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách địa bàn (xã) kèm khu phố, lọc theo tổ địa bàn */
        get: operations["AreasController_list"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/areas/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết một địa bàn */
        get: operations["AreasController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subjects": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách đối tượng có phân trang/filter/sort/search */
        get: operations["SubjectsController_list"];
        put?: never;
        /** Tạo hồ sơ đối tượng (bắt buộc có địa bàn + khu phố) */
        post: operations["SubjectsController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subjects/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách diện đối tượng (subject_categories) */
        get: operations["SubjectsController_listCategories"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/subjects/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Chi tiết hồ sơ đối tượng
         * @description Mặc định ẩn hồ sơ đã xoá mềm. Truyền includeDeleted=true để xem cả hồ sơ đã xoá.
         */
        get: operations["SubjectsController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Cập nhật hồ sơ đối tượng */
        patch: operations["SubjectsController_update"];
        trace?: never;
    };
    "/api/v1/subjects/{id}/avatar": {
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
        /** Upload ảnh đại diện đối tượng lên RustFS và lưu link vào DB */
        patch: operations["SubjectsController_uploadAvatar"];
        trace?: never;
    };
    "/api/v1/subjects/{id}/soft-delete": {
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
        /** Xóa mềm đối tượng (chuyển status sang DA_XOA_DIEN) */
        patch: operations["SubjectsController_softDelete"];
        trace?: never;
    };
    "/api/v1/subjects/{id}/restore": {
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
        /** Khôi phục đối tượng đã xóa mềm */
        patch: operations["SubjectsController_restore"];
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        UpdateMeDto: {
            fullName?: string;
            phone?: string;
        };
        CreateUserDto: {
            /** @example nguyenvana */
            username: string;
            /** @example Nguyễn Văn A */
            fullName: string;
            /** @example ChangeMe!123456 */
            password: string;
            /** @example Thượng úy */
            rank?: string;
            /** @example Cán bộ quản lý */
            position?: string;
            /** @example 0901234567 */
            phone?: string;
            /**
             * @default OFFICER
             * @enum {string}
             */
            role: "ADMIN" | "COMMANDER" | "OFFICER" | "VIEWER";
            /** @default true */
            isActive: boolean;
            /** @description UUID đơn vị trực thuộc */
            unitId?: string;
        };
        UpdateUserDto: {
            fullName?: string;
            rank?: string;
            position?: string;
            phone?: string;
            /** @enum {string} */
            role?: "ADMIN" | "COMMANDER" | "OFFICER" | "VIEWER";
            isActive?: boolean;
            /** @description UUID đơn vị trực thuộc */
            unitId?: string;
        };
        RegisterDto: {
            /** @example nguyenvana */
            username: string;
            /** @example ChangeMe!123456 */
            password: string;
            /** @example Nguyễn Văn A */
            fullName: string;
            /** @example 0901234567 */
            phone?: string;
        };
        LoginDto: {
            /** @example nguyenvana */
            username: string;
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
        CreateSubjectDto: {
            /** @example Nguyễn Văn A */
            fullName: string;
            /** @example A Tám */
            aliases?: string;
            /**
             * @default NAM
             * @enum {string}
             */
            gender: "NAM" | "NU" | "KHAC";
            /**
             * @description YYYY-MM-DD
             * @example 1985-03-12
             */
            dateOfBirth?: string;
            /** @example 1985 */
            birthYear?: number;
            /**
             * @description CCCD 9 hoặc 12 số
             * @example 079000000001
             */
            cccd?: string;
            /** @default Việt Nam */
            nationality: string;
            ethnicity?: string;
            phone?: string;
            permanentAddress?: string;
            temporaryAddress?: string;
            hometown?: string;
            occupation?: string;
            identifyingMarks?: string;
            /** @description Đường dẫn ảnh đã upload lên RustFS */
            avatarUrl?: string;
            /** @description UUID diện đối tượng (subject_categories.id) */
            categoryId: string;
            /** @description UUID địa bàn quản lý (areas.id) */
            areaId: string;
            /** @description UUID khu phố (neighborhoods.id) */
            neighborhoodId: string;
            /**
             * @default TRUNG_BINH
             * @enum {string}
             */
            riskLevel: "THAP" | "TRUNG_BINH" | "CAO" | "DAC_BIET";
            /** @description UUID đơn vị quản lý */
            assignedUnitId?: string;
            /** @description UUID cán bộ phụ trách */
            assignedOfficerId?: string;
            /** @description Dữ liệu mở rộng theo diện (vd: nhóm, đại diện khu phố) */
            extraData?: Record<string, never>;
            note?: string;
        };
        UpdateSubjectDto: {
            fullName?: string;
            aliases?: string;
            /** @enum {string} */
            gender?: "NAM" | "NU" | "KHAC";
            /** @example 1985-03-12 */
            dateOfBirth?: string;
            birthYear?: number;
            cccd?: string;
            nationality?: string;
            ethnicity?: string;
            phone?: string;
            permanentAddress?: string;
            temporaryAddress?: string;
            hometown?: string;
            occupation?: string;
            identifyingMarks?: string;
            /** @description Đường dẫn ảnh đã upload lên RustFS */
            avatarUrl?: string;
            categoryId?: string;
            areaId?: string;
            neighborhoodId?: string;
            /** @enum {string} */
            status?: "DANG_QUAN_LY" | "TAM_DUNG" | "CHUYEN_DIA_BAN" | "DANG_GIAM_GIU" | "DA_XOA_DIEN";
            /** @enum {string} */
            riskLevel?: "THAP" | "TRUNG_BINH" | "CAO" | "DAC_BIET";
            assignedUnitId?: string;
            assignedOfficerId?: string;
            extraData?: Record<string, never>;
            note?: string;
        };
        SoftDeleteSubjectDto: {
            /** @example Chuyển nơi cư trú */
            reason?: string;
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
                /** @description Lọc nhanh theo vai trò */
                role?: "ADMIN" | "COMMANDER" | "OFFICER" | "VIEWER";
                /** @description Lọc nhanh theo trạng thái hoạt động */
                isActive?: boolean;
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
    MediaController_list: {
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
                /** @description Lọc theo loại tệp */
                fileType?: "IMAGE" | "DOCUMENT" | "OTHER";
                /** @description Lọc theo loại thực thể gắn kèm (vd: subjects) */
                entityType?: string;
                /** @description Lọc theo id thực thể gắn kèm */
                entityId?: string;
                /** @description true = chỉ lấy bản ghi đã xóa mềm */
                includeDeleted?: boolean;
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
    MediaController_upload: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                    /** @example subjects */
                    entityType?: string;
                    /** Format: uuid */
                    entityId?: string;
                };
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
    MediaController_getContent: {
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
    MediaController_getById: {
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
    MediaController_softDelete: {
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
    MediaController_restore: {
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
    AreasController_list: {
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
                /** @description Lọc theo tổ địa bàn (1..4) */
                teamNo?: number;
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
    AreasController_getById: {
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
    SubjectsController_list: {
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
                /** @description Lọc nhanh theo diện đối tượng */
                categoryId?: string;
                /** @description Lọc nhanh theo địa bàn (xã) */
                areaId?: string;
                /** @description Lọc nhanh theo khu phố */
                neighborhoodId?: string;
                /** @description Lọc nhanh theo tổ địa bàn (1..4) */
                teamNo?: number;
                status?: "DANG_QUAN_LY" | "TAM_DUNG" | "CHUYEN_DIA_BAN" | "DANG_GIAM_GIU" | "DA_XOA_DIEN";
                riskLevel?: "THAP" | "TRUNG_BINH" | "CAO" | "DAC_BIET";
                gender?: "NAM" | "NU" | "KHAC";
                /** @description true = chỉ lấy bản ghi đã xóa mềm */
                includeDeleted?: boolean;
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
    SubjectsController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateSubjectDto"];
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
    SubjectsController_listCategories: {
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
    SubjectsController_getById: {
        parameters: {
            query: {
                includeDeleted: string;
            };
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
    SubjectsController_update: {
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
                "application/json": components["schemas"]["UpdateSubjectDto"];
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
    SubjectsController_uploadAvatar: {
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
                "multipart/form-data": {
                    /** Format: binary */
                    file: string;
                };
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
    SubjectsController_softDelete: {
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
                "application/json": components["schemas"]["SoftDeleteSubjectDto"];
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
    SubjectsController_restore: {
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
}
