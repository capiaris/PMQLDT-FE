import { useMemo, useState } from 'react';
import { notifier } from '@/core/notify';
import { avatarHue, avatarText } from '@/layouts/avatar';
import { AppModal, AppSvgIcon } from '@/ui';
import {
  buildMockSessions,
  buildMonthGrid,
  buildReminders,
  dueSessions,
  formatVnDate,
  formatVnDateShort,
  MOCK_SUBJECTS,
  todayIso,
  WEEKDAYS,
  type MockSubject,
} from './calendar.mock';
import {
  RISK_LEVEL_LABELS,
  SESSION_STATUS,
  type CareSession,
  type SessionStatus,
} from './calendar.types';

const LEVEL_COLORS: Record<MockSubject['riskLevel'], string> = {
  high: '#e5566a',
  mid: '#e99a2c',
  low: '#1fa97a',
};

function StatusTag({ status }: { status: SessionStatus }) {
  const meta = SESSION_STATUS[status];
  return (
    <span className="tag" style={{ ['--c' as string]: meta.color }}>
      {meta.label}
    </span>
  );
}

function riskTag(level: MockSubject['riskLevel']) {
  return (
    <span className="tag" style={{ ['--c' as string]: LEVEL_COLORS[level] }}>
      {RISK_LEVEL_LABELS[level]}
    </span>
  );
}

/** Trang Lịch cảm hoá theo bản mẫu CADK (dữ liệu mẫu, API cảm hoá sẽ nối sau). */
export function CalendarPage() {
  const [month, setMonth] = useState(() => {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() };
  });
  const [sessions] = useState<CareSession[]>(() => buildMockSessions());
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [activeSession, setActiveSession] = useState<CareSession | null>(null);

  const today = todayIso();
  const cells = useMemo(() => buildMonthGrid(month.year, month.month), [month]);
  const reminders = useMemo(() => buildReminders(sessions, MOCK_SUBJECTS), [sessions]);
  const due = useMemo(() => dueSessions(sessions), [sessions]);

  const eventsByDate = useMemo(() => {
    const map = new Map<string, CareSession[]>();
    sessions
      .filter((x) => x.status !== 'cancel')
      .forEach((x) => {
        const list = map.get(x.date) ?? [];
        list.push(x);
        map.set(x.date, list);
      });
    return map;
  }, [sessions]);

  const shiftMonth = (delta: number) => {
    setMonth((prev) => {
      const d = new Date(prev.year, prev.month + delta, 1);
      return { year: d.getFullYear(), month: d.getMonth() };
    });
  };

  const handleDayClick = (iso: string) => {
    const list = eventsByDate.get(iso) ?? [];
    if (list.length > 0) {
      setSelectedDate(iso);
      return;
    }
    if (iso >= today) {
      notifier.info(`Chưa có lịch ngày ${formatVnDate(iso)}. Chức năng lên lịch sẽ nối API sau.`);
    }
  };

  const handleCreateSchedule = () => {
    notifier.info('Chức năng Xếp lịch tháng sẽ nối API cảm hoá sau.');
  };

  const handleSubmitResult = (session: CareSession) => {
    setActiveSession(null);
    notifier.info(`Nộp minh chứng cho ${session.subjectName} — sẽ nối API cảm hoá sau.`);
  };

  const handleMove = (session: CareSession) => {
    setActiveSession(null);
    notifier.info(`Dời lịch cho ${session.subjectName} — sẽ nối API cảm hoá sau.`);
  };

  const renderDayModal = () => {
    if (!selectedDate) return null;
    const list = eventsByDate.get(selectedDate) ?? [];
    return (
      <AppModal
        open
        title={`Lịch ngày ${formatVnDate(selectedDate)}`}
        onClose={() => setSelectedDate(null)}
        footer={null}
        width={480}
      >
        {list.map((x) => (
          <button
            key={x.id}
            type="button"
            className="item"
            style={{ width: '100%', textAlign: 'left' }}
            onClick={() => {
              setSelectedDate(null);
              setActiveSession(x);
            }}
          >
            <div>
              <b>
                {x.time} · {x.subjectName}
              </b>
              <small>{x.area}</small>
            </div>
            <StatusTag status={x.status} />
          </button>
        ))}
      </AppModal>
    );
  };

  const renderSessionModal = () => {
    if (!activeSession) return null;
    const x = activeSession;
    const subject = MOCK_SUBJECTS.find((s) => s.id === x.subjectId);
    const future = x.status === 'planned' && x.date > today && !x.pendingMove;
    const dueNow =
      (x.status === 'planned' && x.date <= today) ||
      x.status === 'result_back' ||
      x.status === 'result_wait';
    const level = subject?.riskLevel ?? x.riskLevel;
    return (
      <AppModal
        open
        title={x.subjectName}
        onClose={() => setActiveSession(null)}
        footer={null}
        width={520}
      >
        <p className="cur">
          <b>
            {formatVnDate(x.date)} · {x.time}
          </b>{' '}
          <StatusTag status={x.status} />
          {x.moved ? <small> (đã dời {x.moved} lần)</small> : null}
          <br />
          Mức {RISK_LEVEL_LABELS[level]} · {x.area ?? '—'}
        </p>
        {x.pendingMove ? (
          <div className="note" style={{ ['--c' as string]: '#8b5cf6' }}>
            Đang chờ duyệt dời lịch sang{' '}
            <b>
              {formatVnDate(x.pendingMove.date)} {x.pendingMove.time}
            </b>
            <br />
            <small>{x.pendingMove.reason}</small>
          </div>
        ) : null}
        <div className="acts" style={{ justifyContent: 'flex-start' }}>
          {future ? (
            <button type="button" className="btn pri" onClick={() => handleMove(x)}>
              Dời lịch
            </button>
          ) : null}
          {dueNow ? (
            <button type="button" className="btn pri" onClick={() => handleSubmitResult(x)}>
              Nộp minh chứng, chấm điểm
            </button>
          ) : null}
        </div>
        {future && subject ? (
          <p className="cur" style={{ marginTop: 12 }}>
            Đã dời {subject.moves}/6 lần của đối tượng này.
          </p>
        ) : null}
      </AppModal>
    );
  };

  return (
    <>
      <header>
        <div>
          <h1>Lịch cảm hoá</h1>
          <p>
            Hôm nay {formatVnDate(today)} · {reminders.length} nhắc việc
          </p>
        </div>
        <div className="acts">
          <button type="button" className="btn pri" onClick={handleCreateSchedule}>
            <AppSvgIcon name="plus" /> Xếp lịch tháng
          </button>
        </div>
      </header>

      {due.length > 0 ? (
        <div className="card due">
          <h3>Cần nộp minh chứng và chấm điểm ({due.length})</h3>
          {due.map((x) => (
            <div className="item" key={x.id}>
              <div>
                <b>{x.subjectName}</b>
                <small>
                  {x.time} · {formatVnDate(x.date)}
                  {x.status === 'result_back' && x.reason ? ` · bị trả lại: ${x.reason}` : ''}
                </small>
              </div>
              <button type="button" className="btn pri sm" onClick={() => handleSubmitResult(x)}>
                <AppSvgIcon name="clip" /> Nộp ngay
              </button>
            </div>
          ))}
        </div>
      ) : null}

      <div className="cols">
        <div className="card">
          <div className="calhead">
            <button
              type="button"
              className="btn sm"
              onClick={() => shiftMonth(-1)}
              aria-label="Tháng trước"
            >
              ‹
            </button>
            <b>
              Tháng {month.month + 1}/{month.year}
            </b>
            <button
              type="button"
              className="btn sm"
              onClick={() => shiftMonth(1)}
              aria-label="Tháng sau"
            >
              ›
            </button>
          </div>
          <div className="cal">
            {WEEKDAYS.map((d) => (
              <div className="dow" key={d}>
                {d}
              </div>
            ))}
            {cells.map((cell) => {
              const list = eventsByDate.get(cell.iso) ?? [];
              return (
                <div
                  key={cell.iso}
                  className={`day${cell.inMonth ? '' : ' off'}${cell.isToday ? ' today' : ''}`}
                  onClick={() => handleDayClick(cell.iso)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === 'Enter' || event.key === ' ') handleDayClick(cell.iso);
                  }}
                >
                  <i>{cell.day}</i>
                  {list.map((x) => (
                    <span
                      key={x.id}
                      className="ev"
                      style={{ ['--c' as string]: SESSION_STATUS[x.status].color }}
                      onClick={(event) => {
                        event.stopPropagation();
                        setActiveSession(x);
                      }}
                    >
                      {x.time.slice(0, 2)}h {x.subjectName.split(' ').slice(-2).join(' ')}
                    </span>
                  ))}
                </div>
              );
            })}
          </div>
          <div className="legend">
            {Object.values(SESSION_STATUS)
              .filter((s) => s.label !== SESSION_STATUS.cancel.label)
              .map((s) => (
                <span key={s.label}>
                  <i style={{ ['--c' as string]: s.color }} />
                  {s.label}
                </span>
              ))}
          </div>
        </div>

        <div className="card">
          <h3>Nhắc việc</h3>
          {reminders.length === 0 ? (
            <div className="empty">Không có việc cần nhắc</div>
          ) : (
            reminders.map((r, index) => (
              <div className="item" key={`${r.title}-${index}`}>
                <span className="bell" style={{ ['--c' as string]: r.color }}>
                  <AppSvgIcon name="bell" />
                </span>
                <div>
                  <b>{r.title}</b>
                  <small>{r.subtitle}</small>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="card" style={{ marginTop: 16 }}>
        <h3>Phiên cảm hoá trong tháng</h3>
        <p className="hint2">
          Danh sách phiên của tháng {month.month + 1}/{month.year} — dùng để đối chiếu nhanh với
          lịch phía trên.
        </p>
        <table>
          <thead>
            <tr>
              <th>Đối tượng</th>
              <th>Ngày</th>
              <th>Giờ</th>
              <th className="hide-m">Địa bàn</th>
              <th>Mức</th>
              <th>Trạng thái</th>
            </tr>
          </thead>
          <tbody>
            {(() => {
              const prefix = `${month.year}-${String(month.month + 1).padStart(2, '0')}`;
              const list = sessions
                .filter((x) => x.date.startsWith(prefix) && x.status !== 'cancel')
                .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
              if (list.length === 0) {
                return (
                  <tr>
                    <td colSpan={6}>
                      <div className="empty">Không có phiên nào trong tháng này</div>
                    </td>
                  </tr>
                );
              }
              return list.map((x) => {
                const subject = MOCK_SUBJECTS.find((s) => s.id === x.subjectId);
                const hue = avatarHue(x.subjectName);
                return (
                  <tr key={x.id} onClick={() => setActiveSession(x)} style={{ cursor: 'pointer' }}>
                    <td>
                      <div className="who">
                        <span
                          className="av"
                          style={{
                            background: `linear-gradient(135deg,hsl(${hue} 55% 52%),hsl(${hue + 40} 55% 36%))`,
                          }}
                        >
                          {avatarText(x.subjectName)}
                        </span>
                        <div>
                          <b>{x.subjectName}</b>
                          <small>{x.area ?? '—'}</small>
                        </div>
                      </div>
                    </td>
                    <td>{formatVnDateShort(x.date)}</td>
                    <td>{x.time}</td>
                    <td className="hide-m">{x.area ?? '—'}</td>
                    <td>{riskTag(subject?.riskLevel ?? x.riskLevel)}</td>
                    <td>
                      <StatusTag status={x.status} />
                    </td>
                  </tr>
                );
              });
            })()}
          </tbody>
        </table>
      </div>

      {renderDayModal()}
      {renderSessionModal()}
    </>
  );
}
