import { useState, type FormEvent } from 'react'
import { readClubSyncKey } from '../lib/clubSync'
import { useStore } from '../store'

export function SyncSetup() {
  const { syncGate, syncLabel, connectSyncKey, clearSyncKey } = useStore()
  const [key, setKey] = useState(() => readClubSyncKey())
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (syncGate === 'ready' || syncGate === 'connecting') {
    return null
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setBusy(true)
    const ok = await connectSyncKey(key)
    setBusy(false)
    if (!ok) setError('Nhập mã đồng bộ CLB')
  }

  const title =
    syncGate === 'unset'
      ? 'Chưa cấu hình mã đồng bộ trên hệ thống'
      : syncGate === 'bad-key'
        ? 'Mã đồng bộ chưa đúng'
        : 'Đồng bộ điện thoại ↔ máy tính'

  const hint =
    syncGate === 'unset'
      ? 'Thêm mã CLUB_SYNC_KEY trong form Secrets của app (cùng mã sẽ dùng trên ĐT và máy tính), rồi nhập lại bên dưới.'
      : 'Nhập cùng một mã trên điện thoại và máy tính. Sau đó sửa trên ĐT là máy tính cũng cập nhật (và ngược lại).'

  return (
    <div className="card stack sync-setup" style={{ borderColor: 'var(--gold)' }}>
      <h3 style={{ margin: 0 }}>{title}</h3>
      <p className="muted" style={{ margin: 0 }}>
        {hint}
      </p>
      <p className="muted" style={{ margin: 0 }}>
        Trạng thái: {syncLabel}
      </p>
      <form className="stack" onSubmit={onSubmit}>
        <label className="field">
          <span>Mã đồng bộ CLB</span>
          <input
            type="password"
            autoComplete="off"
            value={key}
            onChange={(e) => setKey(e.target.value)}
            placeholder="Ví dụ: VietAn2026"
            required
          />
        </label>
        {error && <div className="banner banner-warn">{error}</div>}
        <button type="submit" className="btn btn-primary" disabled={busy}>
          {busy ? 'Đang kết nối…' : 'Kết nối sổ CLB'}
        </button>
        {readClubSyncKey() && (
          <button type="button" className="btn btn-ghost" onClick={clearSyncKey}>
            Xóa mã trên máy này
          </button>
        )}
      </form>
    </div>
  )
}
