import test from 'node:test';
import assert from 'node:assert/strict';
import { loadAllEnrollments, summarizeMonitoring } from '../src/services/adminMonitoring.js';

test('monitoring counts actionable data and distinguishes unavailable sources', () => {
  const now = Date.parse('2026-11-25T12:00:00Z');
  const data = summarizeMonitoring({
    dashboard: { courses: [{ id: 'a', docenteId: null, totalLessonsCount: 0, activeStudents: 1, averageCompletionRate: null }, { id: 'b', docenteId: 'm', totalLessonsCount: 2, activeStudents: 1, averageCompletionRate: 30 }] },
    users: [{ role: 'estudiante', mentorId: null }, { role: 'mentor' }],
    sessions: [{ status: 'scheduled', scheduledAt: '2026-11-26T12:00:00Z', joinUrl: '' }, { status: 'ended', scheduledAt: '2026-11-26T12:00:00Z' }],
    videos: [{ status: 'error' }, { status: 'pending' }],
    tickets: [{ status: 'open', assigned_to: null }, { status: 'resolved', assigned_to: null }, { status: 'in_progress', assigned_to: 'agent' }],
    enrollments: [{ status: 'suspended' }, { status: 'active', expires_at: '2026-11-28T12:00:00Z' }, { status: 'active', expires_at: '2026-11-20T12:00:00Z' }],
  }, now);
  assert.deepEqual([data.missingZoom, data.missingMentor, data.missingLessons, data.studentsWithoutMentor, data.suspended, data.expiring, data.failedVideos, data.pendingVideos, data.pendingTickets, data.unassignedTickets], [1, 1, 1, 1, 1, 1, 1, 1, 2, 1]);
  assert.equal(data.progress[0].id, 'b');
  assert.equal(data.activeEnrollments, 1);
  assert.equal(data.expiredEnrollments, 1);
  assert.equal(summarizeMonitoring({}, now).pendingTickets, undefined);
});

test('all enrollment pages are included and incomplete responses fail', async () => {
  const pages = [{ items: [{ id: 1 }], total: 2 }, { items: [{ id: 2 }], total: 2 }];
  assert.deepEqual(await loadAllEnrollments({ administration: { access: async ({ page }) => pages[page] } }), [{ id: 1 }, { id: 2 }]);
  await assert.rejects(loadAllEnrollments({ administration: { access: async () => ({ items: [], total: 1 }) } }));
});
