import { useMemo, useState } from 'react';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { AppModal } from '@/ui';
import {
  useAreas,
  useCreateOffender,
  useNeighborhoods,
  useOffenderCategories,
  useOfficersForAssign,
  useUpdateOffender,
  uploadMediaImage,
  type Offender,
} from './offenders.api';
import {
  GENDER_LABELS,
  GENDER_OPTIONS,
  RISK_LEVEL_OPTIONS,
  todayIso,
  type Gender,
  type RiskLevel,
} from './offenders.constants';

export interface OffenderFormModalProps {
  open: boolean;
  offender: Offender | null;
  onClose: () => void;
  onSaved: (offender: Offender) => void;
}

interface RepInfo {
  name?: string;
  role?: string;
  phone?: string;
}

interface FormState {
  fullName: string;
  aliases: string;
  gender: Gender;
  dateOfBirth: string;
  birthYear: string;
  cccd: string;
  nationality: string;
  ethnicity: string;
  phone: string;
  permanentAddress: string;
  temporaryAddress: string;
  hometown: string;
  occupation: string;
  identifyingMarks: string;
  /** Các diện đã chọn (chọn một hoặc nhiều) */
  categoryIds: string[];
  /** Lựa chọn con theo từng diện: categoryId -> groupId */
  categoryGroups: Record<string, string>;
  areaId: string;
  neighborhoodId: string;
  riskLevel: RiskLevel;
  assignedOfficerId: string;
  note: string;
  repName: string;
  repRole: string;
  repPhone: string;
}

const EMPTY_FORM: FormState = {
  fullName: '',
  aliases: '',
  gender: 'NAM',
  dateOfBirth: '',
  birthYear: '',
  cccd: '',
  nationality: 'Việt Nam',
  ethnicity: '',
  phone: '',
  permanentAddress: '',
  temporaryAddress: '',
  hometown: '',
  occupation: '',
  identifyingMarks: '',
  categoryIds: [],
  categoryGroups: {},
  areaId: '',
  neighborhoodId: '',
  riskLevel: 'TRUNG_BINH',
  assignedOfficerId: '',
  note: '',
  repName: '',
  repRole: '',
  repPhone: '',
};

function formFromOffender(offender: Offender | null): FormState {
  if (!offender) return EMPTY_FORM;
  const extra = offender.extraData ?? {};
  const rep = (extra.rep as RepInfo | undefined) ?? {};
  const assignments = offender.categories ?? [];
  const categoryIds = assignments.length
    ? assignments.map((item) => item.categoryId)
    : [offender.categoryId];
  const categoryGroups: Record<string, string> = {};
  for (const item of assignments) {
    if (item.groupId) categoryGroups[item.categoryId] = item.groupId;
  }
  return {
    fullName: offender.fullName,
    aliases: offender.aliases ?? '',
    gender: offender.gender,
    dateOfBirth: offender.dateOfBirth ? offender.dateOfBirth.slice(0, 10) : '',
    birthYear: offender.birthYear ? String(offender.birthYear) : '',
    cccd: offender.cccd ?? '',
    nationality: offender.nationality ?? 'Việt Nam',
    ethnicity: offender.ethnicity ?? '',
    phone: offender.phone ?? '',
    permanentAddress: offender.permanentAddress ?? '',
    temporaryAddress: offender.temporaryAddress ?? '',
    hometown: offender.hometown ?? '',
    occupation: offender.occupation ?? '',
    identifyingMarks: offender.identifyingMarks ?? '',
    categoryIds,
    categoryGroups,
    areaId: offender.areaId ?? '',
    neighborhoodId: offender.neighborhoodId ?? '',
    riskLevel: offender.riskLevel,
    assignedOfficerId: offender.assignedOfficerId ?? '',
    note: offender.note ?? '',
    repName: rep.name ?? '',
    repRole: rep.role ?? '',
    repPhone: rep.phone ?? '',
  };
}

/** Modal thêm/sửa hồ sơ đối tượng theo bản mẫu cadk-source, nối API /offenders + /areas + /media-files. */
export function OffenderFormModal({ open, offender, onClose, onSaved }: OffenderFormModalProps) {
  const isEdit = !!offender;
  const currentUser = useAuthStore((state) => state.user);
  const permissions = currentUser?.permissions ?? [];
  const canEditOfficer = permissions.includes('offenders:update');

  const { data: categories = [] } = useOffenderCategories();
  const { data: areas = [] } = useAreas();
  // Khi sửa hồ sơ mới tải danh sách cán bộ (role OFFICER) để chọn cán bộ phụ trách.
  const { data: officers = [] } = useOfficersForAssign(canEditOfficer && open && isEdit);

  const createOffender = useCreateOffender();
  const updateOffender = useUpdateOffender();

  const [form, setForm] = useState<FormState>(() =>
    offender ? formFromOffender(offender) : EMPTY_FORM,
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevOffender, setPrevOffender] = useState(offender);

  if (open !== prevOpen || offender !== prevOffender) {
    setPrevOpen(open);
    setPrevOffender(offender);
    if (open) {
      setForm(
        offender ? formFromOffender(offender) : { ...EMPTY_FORM, areaId: areas[0]?.id ?? '' },
      );
      setAvatarFile(null);
    }
  }

  const setField = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  // Khi mở form tạo mới mà danh sách địa bàn chưa tải xong, select hiển thị mặc định
  // địa bàn đầu tiên — đồng bộ giá trị hiệu lực để payload khớp với những gì đang thấy.
  const effectiveAreaId = form.areaId || areas[0]?.id || '';
  const effectiveArea = areas.find((area) => area.id === effectiveAreaId) ?? null;
  const { data: neighborhoods = [] } = useNeighborhoods(effectiveAreaId);
  const effectiveNeighborhoodId = form.neighborhoodId || neighborhoods[0]?.id || '';

  // Đổi địa bàn → gọi API lấy khu phố thuộc địa bàn mới và chọn lại khu phố đầu tiên.
  const handleAreaChange = (areaId: string) => {
    setForm((prev) => ({
      ...prev,
      areaId,
      neighborhoodId: '',
    }));
  };

  const selectedCategories = useMemo(
    () =>
      form.categoryIds
        .map((id) => categories.find((item) => item.id === id))
        .filter((item): item is (typeof categories)[number] => !!item),
    [categories, form.categoryIds],
  );
  const specialCategories = selectedCategories.filter((item) => item.groups.length > 0);

  const toggleCategory = (categoryId: string, checked: boolean) => {
    setForm((prev) => {
      const category = categories.find((item) => item.id === categoryId);
      const nextIds = checked
        ? [...prev.categoryIds, categoryId]
        : prev.categoryIds.filter((id) => id !== categoryId);
      const nextGroups = { ...prev.categoryGroups };
      if (!checked) {
        delete nextGroups[categoryId];
      } else if (category && category.groups.length > 0) {
        nextGroups[categoryId] = nextGroups[categoryId] ?? category.groups[0]!.id;
      }
      return { ...prev, categoryIds: nextIds, categoryGroups: nextGroups };
    });
  };

  const handleSubmit = async () => {
    const fullName = form.fullName.trim();
    if (!fullName) {
      notifier.warning('Vui lòng nhập họ và tên.');
      return;
    }
    if (form.categoryIds.length === 0) {
      notifier.warning('Chọn ít nhất một diện đối tượng.');
      return;
    }
    for (const category of specialCategories) {
      if (!form.categoryGroups[category.id]) {
        notifier.warning(`Vui lòng chọn lựa chọn con cho diện "${category.name}".`);
        return;
      }
    }
    if (!effectiveAreaId || !effectiveNeighborhoodId) {
      notifier.warning('Vui lòng chọn địa bàn và khu phố.');
      return;
    }
    if (form.cccd.trim() && !/^[0-9]{9}([0-9]{3})?$/.test(form.cccd.trim())) {
      notifier.warning('CCCD phải gồm 9 hoặc 12 chữ số.');
      return;
    }

    const extraData: Record<string, unknown> = { ...(offender?.extraData ?? {}) };
    delete extraData.group;
    if (form.repName.trim() || form.repRole.trim() || form.repPhone.trim()) {
      extraData.rep = {
        name: form.repName.trim(),
        role: form.repRole.trim(),
        phone: form.repPhone.trim(),
      };
    } else {
      delete extraData.rep;
    }

    const selections = form.categoryIds.map((categoryId) => ({
      categoryId,
      groupId: form.categoryGroups[categoryId] || undefined,
    }));

    const payload = {
      fullName,
      aliases: form.aliases.trim() || undefined,
      gender: form.gender,
      dateOfBirth: form.dateOfBirth || undefined,
      birthYear: form.birthYear ? Number(form.birthYear) : undefined,
      cccd: form.cccd.trim() || undefined,
      nationality: form.nationality.trim() || undefined,
      ethnicity: form.ethnicity.trim() || undefined,
      phone: form.phone.trim() || undefined,
      permanentAddress: form.permanentAddress.trim() || undefined,
      temporaryAddress: form.temporaryAddress.trim() || undefined,
      hometown: form.hometown.trim() || undefined,
      occupation: form.occupation.trim() || undefined,
      identifyingMarks: form.identifyingMarks.trim() || undefined,
      categoryId: form.categoryIds[0]!,
      categories: selections,
      areaId: effectiveAreaId,
      neighborhoodId: effectiveNeighborhoodId,
      riskLevel: form.riskLevel,
      // Khi tạo mới: bỏ trống -> backend mặc định cán bộ tạo chính là cán bộ phụ trách.
      // Khi sửa: gửi id đã chọn, hoặc null để bỏ gán.
      assignedOfficerId: isEdit
        ? canEditOfficer
          ? form.assignedOfficerId || null
          : undefined
        : undefined,
      extraData,
      note: form.note.trim() || undefined,
    };

    setSaving(true);
    try {
      let saved = offender
        ? await updateOffender.mutateAsync({ id: offender.id, ...payload })
        : await createOffender.mutateAsync(payload);

      if (avatarFile) {
        try {
          // Bước 1: upload ảnh lên RustFS -> backend trả `contentUrl`.
          // Bước 2: lưu link đó vào `avatar_url` của hồ sơ.
          const media = await uploadMediaImage(avatarFile, saved.id);
          saved = await updateOffender.mutateAsync({
            id: saved.id,
            avatarUrl: media.contentUrl,
          });
        } catch (uploadError) {
          notifier.error(
            uploadError instanceof ApiClientError
              ? `Đã lưu hồ sơ nhưng tải ảnh lỗi: ${uploadError.message}`
              : 'Đã lưu hồ sơ nhưng tải ảnh lỗi.',
          );
        }
      }

      notifier.success(isEdit ? 'Đã lưu hồ sơ đối tượng.' : 'Đã thêm đối tượng mới.');
      onSaved(saved);
    } catch (error) {
      notifier.error(error instanceof ApiClientError ? error.message : 'Lưu hồ sơ thất bại.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AppModal
      open={open}
      title={isEdit ? 'Sửa hồ sơ đối tượng' : 'Thêm đối tượng'}
      onClose={onClose}
      onOk={() => void handleSubmit()}
      okText={isEdit ? 'Lưu' : 'Thêm đối tượng'}
      cancelText="Huỷ"
      confirmLoading={saving}
      width={760}
    >
      <h4>Thông tin cơ bản</h4>
      <div className="grid2">
        <label className="fld">
          <span>Họ và tên</span>
          <input
            value={form.fullName}
            onChange={(event) => setField('fullName', event.target.value)}
            placeholder="Nguyễn Văn A"
            required
          />
        </label>
        <label className="fld">
          <span>Giới tính</span>
          <select
            value={form.gender}
            onChange={(event) => setField('gender', event.target.value as Gender)}
          >
            {GENDER_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>Ngày sinh</span>
          <input
            type="date"
            value={form.dateOfBirth}
            max={todayIso()}
            onChange={(event) => setField('dateOfBirth', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Hoặc chỉ năm sinh (nếu không rõ ngày)</span>
          <input
            type="number"
            min={1900}
            max={2100}
            value={form.birthYear}
            onChange={(event) => setField('birthYear', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Số CCCD (9 hoặc 12 số, có thể để trống)</span>
          <input
            value={form.cccd}
            onChange={(event) => setField('cccd', event.target.value)}
            inputMode="numeric"
            placeholder="079000000001"
          />
        </label>
        <label className="fld">
          <span>Mức nguy cơ</span>
          <select
            value={form.riskLevel}
            onChange={(event) => setField('riskLevel', event.target.value as RiskLevel)}
          >
            {RISK_LEVEL_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <h4>Địa bàn quản lý</h4>
      <div className="grid2">
        <label className="fld">
          <span>Địa bàn (xã)</span>
          <select
            value={effectiveAreaId}
            onChange={(event) => handleAreaChange(event.target.value)}
          >
            {areas.map((area) => (
              <option key={area.id} value={area.id}>
                {area.name}
              </option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>Khu phố</span>
          <select
            value={effectiveNeighborhoodId}
            onChange={(event) => setField('neighborhoodId', event.target.value)}
            required
          >
            {neighborhoods.map((neighborhood) => (
              <option key={neighborhood.id} value={neighborhood.id}>
                {neighborhood.name}
              </option>
            ))}
          </select>
        </label>
      </div>
      {effectiveArea ? (
        <p className="cur">
          Tổ địa bàn: <b>Tổ {effectiveArea.teamNo}</b> (tự xác định theo xã)
        </p>
      ) : null}

      <label className="fld">
        <span>Nơi thường trú</span>
        <input
          value={form.permanentAddress}
          onChange={(event) => setField('permanentAddress', event.target.value)}
        />
      </label>
      <label className="fld">
        <span>Ghi chú biểu hiện</span>
        <textarea
          rows={2}
          value={form.identifyingMarks}
          onChange={(event) => setField('identifyingMarks', event.target.value)}
        />
      </label>

      <p className="fld">
        <span>Diện đối tượng (chọn một hoặc nhiều)</span>
      </p>
      <div className="chips">
        {categories.map((category) => (
          <label key={category.id}>
            <input
              type="checkbox"
              checked={form.categoryIds.includes(category.id)}
              onChange={(event) => toggleCategory(category.id, event.target.checked)}
            />
            {category.name}
          </label>
        ))}
      </div>
      {specialCategories.map((category) => (
        <div key={category.id} className="dienbox">
          <label className="fld">
            <span>Nhóm thuộc diện: {category.name}</span>
            <select
              value={form.categoryGroups[category.id] ?? ''}
              onChange={(event) =>
                setForm((prev) => ({
                  ...prev,
                  categoryGroups: {
                    ...prev.categoryGroups,
                    [category.id]: event.target.value,
                  },
                }))
              }
            >
              {category.groups.map((group) => (
                <option key={group.id} value={group.id}>
                  {group.name}
                </option>
              ))}
            </select>
          </label>
        </div>
      ))}

      <h4>Thành phần quản lý</h4>
      <div className="grid2">
        <label className="fld">
          <span>Cán bộ phụ trách</span>
          {isEdit ? (
            <select
              value={form.assignedOfficerId}
              disabled={!canEditOfficer}
              onChange={(event) => setField('assignedOfficerId', event.target.value)}
            >
              <option value="">— Chưa giao —</option>
              {officers.map((officer) => (
                <option key={officer.id} value={officer.id}>
                  {officer.fullName}
                </option>
              ))}
            </select>
          ) : (
            <input
              value={currentUser?.fullName ?? ''}
              disabled
              title="Hồ sơ mới mặc định do cán bộ tạo phụ trách"
            />
          )}
        </label>
        <label className="fld">
          <span>Ảnh chân dung</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
          />
          {avatarFile ? (
            <small className="hint2">Đã chọn: {avatarFile.name} (sẽ upload lên RustFS khi lưu)</small>
          ) : offender?.avatarUrl ? (
            <small className="hint2">Đang dùng ảnh hiện tại; chọn ảnh mới để thay thế.</small>
          ) : null}
        </label>
      </div>

      <h4>Đại diện khu phố</h4>
      <div className="grid2">
        <label className="fld">
          <span>Họ tên</span>
          <input
            value={form.repName}
            onChange={(event) => setField('repName', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Chức vụ</span>
          <input
            value={form.repRole}
            onChange={(event) => setField('repRole', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Số điện thoại</span>
          <input
            type="tel"
            value={form.repPhone}
            onChange={(event) => setField('repPhone', event.target.value)}
          />
        </label>
      </div>

      <h4>Thông tin thêm (không bắt buộc)</h4>
      <div className="grid2">
        <label className="fld">
          <span>Tên gọi khác</span>
          <input
            value={form.aliases}
            onChange={(event) => setField('aliases', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Số điện thoại</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(event) => setField('phone', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Nghề nghiệp</span>
          <input
            value={form.occupation}
            onChange={(event) => setField('occupation', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Dân tộc</span>
          <input
            value={form.ethnicity}
            onChange={(event) => setField('ethnicity', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Quê quán</span>
          <input
            value={form.hometown}
            onChange={(event) => setField('hometown', event.target.value)}
          />
        </label>
        <label className="fld">
          <span>Tạm trú / Nơi ở hiện tại</span>
          <input
            value={form.temporaryAddress}
            onChange={(event) => setField('temporaryAddress', event.target.value)}
          />
        </label>
        <label className="fld" style={{ gridColumn: '1 / -1' }}>
          <span>Ghi chú khác</span>
          <textarea
            rows={2}
            value={form.note}
            onChange={(event) => setField('note', event.target.value)}
          />
        </label>
      </div>
      <p className="hint2">
        Giới tính hiển thị: {GENDER_LABELS[form.gender]}. Hồ sơ mới được cấp mã tự động
        (DT-YYYY-xxxx).
      </p>
    </AppModal>
  );
}
