import { forwardPrivatePost } from "../../_lib";

export async function POST(request: Request) {
  return forwardPrivatePost(request, "/top");
}
