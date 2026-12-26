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
    "/api/v1/users/officers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách cán bộ (role OFFICER, đang hoạt động) để chọn phụ trách hồ sơ */
        get: operations["UsersController_listOfficers"];
        put?: never;
        post?: never;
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
    "/api/v1/media-files/content": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tải nội dung tệp theo đường dẫn content (vd avatar_url) */
        get: operations["MediaController_getContentByUrl"];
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
    "/api/v1/offenders/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách diện đối tượng kèm lựa chọn con */
        get: operations["OffenderCategoriesController_list"];
        put?: never;
        /** Tạo diện đối tượng mới (kèm lựa chọn con đặc thù) */
        post: operations["OffenderCategoriesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/offenders/categories/{id}": {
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
        /** Cập nhật diện đối tượng */
        patch: operations["OffenderCategoriesController_update"];
        trace?: never;
    };
    "/api/v1/offenders/categories/{id}/soft-delete": {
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
        /** Xoá mềm diện đối tượng */
        patch: operations["OffenderCategoriesController_softDelete"];
        trace?: never;
    };
    "/api/v1/offenders/categories/{id}/restore": {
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
        /** Khôi phục diện đối tượng đã xoá mềm */
        patch: operations["OffenderCategoriesController_restore"];
        trace?: never;
    };
    "/api/v1/offenders/categories/{id}/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Thêm lựa chọn con cho diện đặc thù */
        post: operations["OffenderCategoriesController_createGroup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/offenders/categories/{id}/groups/reorder": {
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
        /** Sắp xếp lại thứ tự lựa chọn con của diện */
        patch: operations["OffenderCategoriesController_reorderGroups"];
        trace?: never;
    };
    "/api/v1/offenders/categories/groups/{groupId}": {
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
        /** Cập nhật lựa chọn con của diện */
        patch: operations["OffenderCategoriesController_updateGroup"];
        trace?: never;
    };
    "/api/v1/offenders/categories/groups/{groupId}/soft-delete": {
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
        /** Xoá mềm lựa chọn con của diện */
        patch: operations["OffenderCategoriesController_softDeleteGroup"];
        trace?: never;
    };
    "/api/v1/offenders": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách đối tượng có phân trang/filter/sort/search */
        get: operations["OffendersController_list"];
        put?: never;
        /** Tạo hồ sơ đối tượng (bắt buộc có địa bàn + khu phố) */
        post: operations["OffendersController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/offenders/{id}": {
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
        get: operations["OffendersController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Cập nhật hồ sơ đối tượng */
        patch: operations["OffendersController_update"];
        trace?: never;
    };
    "/api/v1/offenders/{id}/avatar": {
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
        patch: operations["OffendersController_uploadAvatar"];
        trace?: never;
    };
    "/api/v1/offenders/{id}/soft-delete": {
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
        patch: operations["OffendersController_softDelete"];
        trace?: never;
    };
    "/api/v1/offenders/{id}/restore": {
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
        patch: operations["OffendersController_restore"];
        trace?: never;
    };
    "/api/v1/schedules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách lịch cảm hoá (lọc theo tháng, đối tượng, cán bộ, trạng thái) */
        get: operations["SchedulesController_list"];
        put?: never;
        /** Tạo lịch cảm hoá cho một đối tượng trong tháng (nhiều buổi) */
        post: operations["SchedulesController_create"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/schedules/unavailable-dates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Danh sách ngày không thể chọn trong tháng (quá khứ, đã có lịch, ...) */
        get: operations["SchedulesController_unavailableDates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/schedules/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Chi tiết một buổi lịch cảm hoá */
        get: operations["SchedulesController_getById"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Cập nhật buổi lịch cảm hoá (ngày/giờ/ghi chú/trạng thái) */
        patch: operations["SchedulesController_update"];
        trace?: never;
    };
    "/api/v1/schedules/{id}/approve": {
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
        /** Chỉ huy / lãnh đạo duyệt lịch đang chờ duyệt */
        patch: operations["SchedulesController_approve"];
        trace?: never;
    };
    "/api/v1/schedules/{id}/reject": {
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
        /** Chỉ huy / lãnh đạo từ chối lịch đang chờ duyệt */
        patch: operations["SchedulesController_reject"];
        trace?: never;
    };
    "/api/v1/schedules/{id}/soft-delete": {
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
        /** Huỷ/xoá mềm một buổi lịch cảm hoá */
        patch: operations["SchedulesController_softDelete"];
        trace?: never;
    };
    "/api/v1/schedules/{id}/restore": {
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
        /** Khôi phục buổi lịch đã xoá mềm */
        patch: operations["SchedulesController_restore"];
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
        CategoryGroupInputDto: {
            /**
             * @description Mã lựa chọn (bỏ trống sẽ tự sinh)
             * @example HS-G01
             */
            code?: string;
            /** @example Đối tượng PC02 */
            name: string;
            /** @default 0 */
            sortOrder: number;
        };
        CreateOffenderCategoryDto: {
            /** @example HS */
            code: string;
            /** @example Đối tượng hình sự */
            name: string;
            description?: string;
            /** @example #e5566a */
            color?: string;
            /** @default 0 */
            sortOrder: number;
            groups?: components["schemas"]["CategoryGroupInputDto"][];
        };
        UpdateOffenderCategoryDto: {
            name?: string;
            description?: string;
            color?: string;
            sortOrder?: number;
            isActive?: boolean;
        };
        CreateCategoryGroupDto: {
            code?: string;
            /** @example Nghi bán lẻ */
            name: string;
            /** @default 0 */
            sortOrder: number;
        };
        ReorderCategoryGroupsDto: {
            /** @description Danh sách groupId theo thứ tự mới */
            groupIds: string[];
        };
        UpdateCategoryGroupDto: {
            name?: string;
            sortOrder?: number;
            isActive?: boolean;
        };
        OffenderCategorySelectionDto: {
            /** @description UUID diện đối tượng (offender_categories.id) */
            categoryId: string;
            /** @description UUID lựa chọn con (offender_category_groups.id) nếu diện đặc thù */
            groupId?: string;
        };
        CreateOffenderDto: {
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
            /** @description UUID diện chính (offender_categories.id) — tương thích ngược */
            categoryId?: string;
            /** @description Danh sách diện (chọn một hoặc nhiều), kèm lựa chọn con nếu diện đặc thù */
            categories?: components["schemas"]["OffenderCategorySelectionDto"][];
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
            /** @description UUID cán bộ phụ trách (user role OFFICER, đang hoạt động). Bỏ trống = mặc định cán bộ tạo */
            assignedOfficerId?: string;
            /** @description Dữ liệu mở rộng theo diện (vd: nhóm, đại diện khu phố) */
            extraData?: Record<string, never>;
            note?: string;
        };
        UpdateOffenderDto: {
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
            /** @description Thay thế toàn bộ danh sách diện (chọn một hoặc nhiều) */
            categories?: components["schemas"]["OffenderCategorySelectionDto"][];
            areaId?: string;
            neighborhoodId?: string;
            /** @enum {string} */
            status?: "DANG_QUAN_LY" | "TAM_DUNG" | "CHUYEN_DIA_BAN" | "DANG_GIAM_GIU" | "DA_XOA_DIEN";
            /** @enum {string} */
            riskLevel?: "THAP" | "TRUNG_BINH" | "CAO" | "DAC_BIET";
            assignedUnitId?: string;
            /** @description UUID cán bộ phụ trách (user role OFFICER, đang hoạt động); null để bỏ gán */
            assignedOfficerId?: Record<string, never> | null;
            extraData?: Record<string, never>;
            note?: string;
        };
        SoftDeleteOffenderDto: {
            /** @example Chuyển nơi cư trú */
            reason?: string;
        };
        CreateScheduleSessionDto: {
            /**
             * @description Ngày diễn ra (YYYY-MM-DD), thuộc tháng đã chọn
             * @example 2026-12-28
             */
            date: string;
            /**
             * @description Giờ bắt đầu (HH:mm)
             * @example 08:30
             */
            startTime: string;
            /**
             * @description Giờ kết thúc (HH:mm), tuỳ chọn
             * @example 09:30
             */
            endTime?: string;
            /** @example Nhà văn hoá khu phố */
            location?: string;
            note?: string;
        };
        CreateScheduleDto: {
            /** @description UUID đối tượng được lên lịch */
            offenderId: string;
            /**
             * @description Tháng lên lịch (YYYY-MM)
             * @example 2026-12
             */
            monthKey: string;
            sessions: components["schemas"]["CreateScheduleSessionDto"][];
        };
        UpdateScheduleDto: {
            /** @example 2026-12-28 */
            date?: string;
            /** @example 08:30 */
            startTime?: string;
            /** @example 09:30 */
            endTime?: string;
            /** @example Nhà văn hoá khu phố */
            location?: string;
            note?: string;
            /** @enum {string} */
            status?: "PENDING" | "PLANNED" | "REJECTED" | "DONE" | "CANCELLED";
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
    UsersController_listOfficers: {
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
                /** @description Lọc theo loại thực thể gắn kèm (vd: offenders) */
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
                    /** @example offenders */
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
    MediaController_getContentByUrl: {
        parameters: {
            query: {
                /** @description Đường dẫn content đã lưu ở nghiệp vụ (vd /api/v1/media-files/{id}/content) */
                url: unknown;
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
    OffenderCategoriesController_list: {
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
    OffenderCategoriesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOffenderCategoryDto"];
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
    OffenderCategoriesController_update: {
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
                "application/json": components["schemas"]["UpdateOffenderCategoryDto"];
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
    OffenderCategoriesController_softDelete: {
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
    OffenderCategoriesController_restore: {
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
    OffenderCategoriesController_createGroup: {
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
                "application/json": components["schemas"]["CreateCategoryGroupDto"];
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
    OffenderCategoriesController_reorderGroups: {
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
                "application/json": components["schemas"]["ReorderCategoryGroupsDto"];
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
    OffenderCategoriesController_updateGroup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                groupId: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UpdateCategoryGroupDto"];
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
    OffenderCategoriesController_softDeleteGroup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                groupId: string;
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
    OffendersController_list: {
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
                /** @description Lọc nhanh theo lựa chọn con của diện đặc thù */
                categoryGroupId?: string;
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
    OffendersController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateOffenderDto"];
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
    OffendersController_getById: {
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
    OffendersController_update: {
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
                "application/json": components["schemas"]["UpdateOffenderDto"];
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
    OffendersController_uploadAvatar: {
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
    OffendersController_softDelete: {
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
                "application/json": components["schemas"]["SoftDeleteOffenderDto"];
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
    OffendersController_restore: {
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
    SchedulesController_list: {
        parameters: {
            query?: {
                monthKey?: string;
                offenderId?: string;
                officerId?: string;
                status?: "PENDING" | "PLANNED" | "REJECTED" | "DONE" | "CANCELLED";
                fromDate?: string;
                toDate?: string;
                page?: number;
                limit?: number;
                /** @description Tìm theo tên hoặc mã đối tượng */
                search?: string;
                /** @description true = chỉ lấy bản ghi đã xoá mềm */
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
    SchedulesController_create: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CreateScheduleDto"];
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
    SchedulesController_unavailableDates: {
        parameters: {
            query: {
                /** @description Tháng cần kiểm tra (YYYY-MM) */
                monthKey: string;
                /** @description UUID đối tượng (để loại trừ các ngày đã có lịch) */
                offenderId?: string;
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
    SchedulesController_getById: {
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
    SchedulesController_update: {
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
                "application/json": components["schemas"]["UpdateScheduleDto"];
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
    SchedulesController_approve: {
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
    SchedulesController_reject: {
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
    SchedulesController_softDelete: {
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
    SchedulesController_restore: {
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
