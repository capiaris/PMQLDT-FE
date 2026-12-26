import { useMemo, useState } from 'react';
import { useAuthStore } from '@/core/auth';
import { ApiClientError } from '@/core/http';
import { notifier } from '@/core/notify';
import { AppModal } from '@/ui';
import {
  useAreas,
  useCreateSubject,
  useNeighborhoods,
  useSubjectCategories,
  useUpdateSubject,
  useUploadSubjectAvatar,
  useUsersForAssign,
  type Subject,
} from './subjects.api';
import {
  CATEGORY_GROUPS,
  GENDER_LABELS,
  GENDER_OPTIONS,
  RISK_LEVEL_OPTIONS,
  todayIso,
  type Gender,
  type RiskLevel,
} from './subjects.constants';

export interface SubjectFormModalProps {
  open: boolean;
  subject: Subject | null;
  onClose: () => void;
  onSaved: (subject: Subject) => void;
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
  categoryId: string;
  categoryGroup: string;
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
  categoryId: '',
  categoryGroup: '',
  areaId: '',
  neighborhoodId: '',
  riskLevel: 'TRUNG_BINH',
  assignedOfficerId: '',
  note: '',
  repName: '',
  repRole: '',
  repPhone: '',
};

function formFromSubject(subject: Subject | null): FormState {
  if (!subject) return EMPTY_FORM;
  const extra = subject.extraData ?? {};
  const rep = (extra.rep as RepInfo | undefined) ?? {};
  const group = typeof extra.group === 'string' ? extra.group : '';
  return {
    fullName: subject.fullName,
    aliases: subject.aliases ?? '',
    gender: subject.gender,
    dateOfBirth: subject.dateOfBirth ? subject.dateOfBirth.slice(0, 10) : '',
    birthYear: subject.birthYear ? String(subject.birthYear) : '',
    cccd: subject.cccd ?? '',
    nationality: subject.nationality ?? 'Việt Nam',
    ethnicity: subject.ethnicity ?? '',
    phone: subject.phone ?? '',
    permanentAddress: subject.permanentAddress ?? '',
    temporaryAddress: subject.temporaryAddress ?? '',
    hometown: subject.hometown ?? '',
    occupation: subject.occupation ?? '',
    identifyingMarks: subject.identifyingMarks ?? '',
    categoryId: subject.categoryId,
    categoryGroup: group,
    areaId: subject.areaId ?? '',
    neighborhoodId: subject.neighborhoodId ?? '',
    riskLevel: subject.riskLevel,
    assignedOfficerId: subject.assignedOfficerId ?? '',
    note: subject.note ?? '',
    repName: rep.name ?? '',
    repRole: rep.role ?? '',
    repPhone: rep.phone ?? '',
  };
}

/** Modal thêm/sửa hồ sơ đối tượng theo bản mẫu cadk-source, nối API /subjects + /areas + /media-files. */
export function SubjectFormModal({ open, subject, onClose, onSaved }: SubjectFormModalProps) {
  const isEdit = !!subject;
  const permissions = useAuthStore((state) => state.user?.permissions) ?? [];
  const canAssign = permissions.includes('users:read');

  const { data: categories = [] } = useSubjectCategories();
  const { data: areas = [] } = useAreas();
  const { data: officers = [] } = useUsersForAssign(canAssign && open);

  const createSubject = useCreateSubject();
  const updateSubject = useUpdateSubject();
  const uploadAvatar = useUploadSubjectAvatar();

  const [form, setForm] = useState<FormState>(() =>
    subject ? formFromSubject(subject) : EMPTY_FORM,
  );
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [prevOpen, setPrevOpen] = useState(open);
  const [prevSubject, setPrevSubject] = useState(subject);

  if (open !== prevOpen || subject !== prevSubject) {
    setPrevOpen(open);
    setPrevSubject(subject);
    if (open) {
      setForm(
        subject
          ? formFromSubject(subject)
          : { ...EMPTY_FORM, areaId: areas[0]?.id ?? '' },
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
  const effectiveNeighborhoodId =
    form.neighborhoodId || neighborhoods[0]?.id || '';

  // Đổi địa bàn → gọi API lấy khu phố thuộc địa bàn mới và chọn lại khu phố đầu tiên.
  const handleAreaChange = (areaId: string) => {
    setForm((prev) => ({
      ...prev,
      areaId,
      neighborhoodId: '',
    }));
  };

  const selectedCategory = useMemo(
    () => categories.find((item) => item.id === form.categoryId) ?? null,
    [categories, form.categoryId],
  );
  const groupOptions = selectedCategory ? CATEGORY_GROUPS[selectedCategory.code] ?? [] : [];

  const handleSubmit = async () => {
    const fullName = form.fullName.trim();
    if (!fullName) {
      notifier.warning('Vui lòng nhập họ và tên.');
      return;
    }
    if (!form.categoryId) {
      notifier.warning('Vui lòng chọn diện đối tượng.');
      return;
    }
    if (!effectiveAreaId || !effectiveNeighborhoodId) {
      notifier.warning('Vui lòng chọn địa bàn và khu phố.');
      return;
    }
    if (form.cccd.trim() && !/^[0-9]{9}([0-9]{3})?$/.test(form.cccd.trim())) {
      notifier.warning('CCCD phải gồm 9 hoặc 12 chữ số.');
      return;
    }

    const extraData: Record<string, unknown> = { ...(subject?.extraData ?? {}) };
    if (form.categoryGroup) extraData.group = form.categoryGroup;
    else delete extraData.group;
    if (form.repName.trim() || form.repRole.trim() || form.repPhone.trim()) {
      extraData.rep = {
        name: form.repName.trim(),
        role: form.repRole.trim(),
        phone: form.repPhone.trim(),
      };
    } else {
      delete extraData.rep;
    }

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
      categoryId: form.categoryId,
      areaId: effectiveAreaId,
      neighborhoodId: effectiveNeighborhoodId,
      riskLevel: form.riskLevel,
      assignedOfficerId: canAssign ? form.assignedOfficerId || undefined : undefined,
      extraData,
      note: form.note.trim() || undefined,
    };

    setSaving(true);
    try {
      let saved = subject
        ? await updateSubject.mutateAsync({ id: subject.id, ...payload })
        : await createSubject.mutateAsync(payload);

      if (avatarFile) {
        try {
          saved = await uploadAvatar.mutateAsync({ id: saved.id, file: avatarFile });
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
          <select value={effectiveAreaId} onChange={(event) => handleAreaChange(event.target.value)}>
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
        <span>Diện đối tượng (bắt buộc)</span>
      </p>
      <label className="fld">
        <span>Chọn diện</span>
        <select
          value={form.categoryId}
          onChange={(event) => {
            const categoryId = event.target.value;
            const category = categories.find((item) => item.id === categoryId);
            const groups = category ? CATEGORY_GROUPS[category.code] ?? [] : [];
            setForm((prev) => ({
              ...prev,
              categoryId,
              categoryGroup: groups[0] ?? '',
            }));
          }}
        >
          <option value="">— Chọn diện —</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </label>
      {groupOptions.length > 0 ? (
        <div className="dienbox">
          <label className="fld">
            <span>Nhóm thuộc diện: {selectedCategory?.name}</span>
            <select
              value={form.categoryGroup}
              onChange={(event) => setField('categoryGroup', event.target.value)}
            >
              {groupOptions.map((group) => (
                <option key={group} value={group}>
                  {group}
                </option>
              ))}
            </select>
          </label>
        </div>
      ) : null}

      <h4>Thành phần quản lý</h4>
      <div className="grid2">
        <label className="fld">
          <span>Cán bộ phụ trách</span>
          <select
            value={form.assignedOfficerId}
            disabled={!canAssign}
            onChange={(event) => setField('assignedOfficerId', event.target.value)}
          >
            <option value="">— Chưa giao —</option>
            {officers.map((officer) => (
              <option key={officer.id} value={officer.id}>
                {officer.fullName}
              </option>
            ))}
          </select>
        </label>
        <label className="fld">
          <span>Ảnh chân dung</span>
          <input
            type="file"
            accept="image/*"
            onChange={(event) => setAvatarFile(event.target.files?.[0] ?? null)}
          />
        </label>
      </div>

      <h4>Đại diện khu phố</h4>
      <div className="grid2">
        <label className="fld">
          <span>Họ tên</span>
          <input value={form.repName} onChange={(event) => setField('repName', event.target.value)} />
        </label>
        <label className="fld">
          <span>Chức vụ</span>
          <input value={form.repRole} onChange={(event) => setField('repRole', event.target.value)} />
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
        Giới tính hiển thị: {GENDER_LABELS[form.gender]}. Hồ sơ mới được cấp mã tự động (DT-YYYY-xxxx).
      </p>
    </AppModal>
  );
}
