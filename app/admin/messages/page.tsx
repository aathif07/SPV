import type { Metadata } from "next";
import { requireAdmin } from "../../lib/auth";
import { listMessages } from "../../lib/messages";
import AdminShell from "../../components/admin-shell";
import DeletePostButton from "../../components/delete-post-button";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Messages | Admin",
  robots: { index: false, follow: false },
};

const when = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

export default async function AdminMessagesPage() {
  const user = await requireAdmin("/admin/messages");
  const messages = await listMessages();

  return (
    <AdminShell user={user}>
      <div className="admin-head">
        <div>
          <p className="section-label">Share your voice</p>
          <h1>Messages</h1>
          <p className="admin-sub">{messages.length} total · newest first</p>
        </div>
      </div>

      {messages.length === 0 ? (
        <div className="admin-empty">
          <p>No messages yet.</p>
        </div>
      ) : (
        <table className="admin-table">
          <thead>
            <tr>
              <th>From</th>
              <th>Topic</th>
              <th>Message</th>
              <th>Received</th>
              <th aria-label="Actions" />
            </tr>
          </thead>
          <tbody>
            {messages.map((item) => (
              <tr key={item.id}>
                <td>
                  <span className="admin-post-title">{item.name}</span>
                  <a className="admin-slug" href={`tel:${item.mobile.replace(/[^\d+]/g, "")}`}>{item.mobile}</a>
                  <span className="admin-slug">{[item.constituency, item.district].filter(Boolean).join(", ")}</span>
                </td>
                <td data-label="Topic">{item.topic}</td>
                <td data-label="Message"><p className="admin-message">{item.message}</p></td>
                <td data-label="Received">{when.format(item.createdAt)}</td>
                <td className="admin-actions" data-label="Actions">
                  <DeletePostButton id={item.id} title={`message from ${item.name}`} endpoint="/api/admin/messages" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </AdminShell>
  );
}
