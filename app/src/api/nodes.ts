/**
 * Nameplate writes. Each one is a schema.Node to the backend, which
 * validates it with the engine's own validator, recomputes, and publishes.
 * The store refreshes here as well as on the event, so the writing tab does
 * not wait a round trip on the stream.
 *
 * Errors are the server's sentence (ApiError.message); the form shows it.
 */
import { FACILITY_ID, del, post, put } from "./client";
import { refreshAssessment } from "./assessment";
import { refreshFacility, type Node } from "./facility";
import { refreshHistory } from "./history";

async function settle(fid: string): Promise<void> {
  await Promise.all([refreshAssessment(fid), refreshFacility(fid), refreshHistory(fid)]);
}

export async function createNode(node: Node, fid = FACILITY_ID): Promise<Node> {
  const saved = await post<Node>(`/facilities/${fid}/nodes`, node);
  await settle(fid);
  return saved;
}

export async function updateNode(node: Node, fid = FACILITY_ID): Promise<Node> {
  const saved = await put<Node>(`/facilities/${fid}/nodes/${node.id}`, node);
  await settle(fid);
  return saved;
}

export async function deleteNode(id: string, fid = FACILITY_ID): Promise<void> {
  await del(`/facilities/${fid}/nodes/${id}`);
  await settle(fid);
}
