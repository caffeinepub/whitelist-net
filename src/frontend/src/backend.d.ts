import type { Principal } from "@icp-sdk/core/principal";
export interface Some<T> {
    __kind__: "Some";
    value: T;
}
export interface None {
    __kind__: "None";
}
export type Option<T> = Some<T> | None;
export interface Reply {
    id: bigint;
    content: string;
    timestamp: bigint;
    postId: bigint;
}
export interface Post {
    id: bigint;
    title: string;
    content: string;
    lastActivity: bigint;
    number: bigint;
    timestamp: bigint;
    replyCount: bigint;
}
export interface backendInterface {
    createPost(token: string, title: string, content: string): Promise<bigint>;
    createReply(token: string, postId: bigint, content: string): Promise<bigint>;
    getPost(id: bigint): Promise<{
        post: Post;
        replies: Array<Reply>;
    }>;
    listPosts(): Promise<Array<Post>>;
}
