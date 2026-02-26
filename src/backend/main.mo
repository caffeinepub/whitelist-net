import Map "mo:core/Map";
import Time "mo:core/Time";
import Array "mo:core/Array";
import Text "mo:core/Text";
import Iter "mo:core/Iter";
import Nat64 "mo:core/Nat64";
import Order "mo:core/Order";
import Runtime "mo:core/Runtime";

actor {
  module Post {
    public func compareByLastActivity(post1 : Post, post2 : Post) : Order.Order {
      Nat64.compare(Nat64.fromIntWrap(post2.lastActivity), Nat64.fromIntWrap(post1.lastActivity));
    };
  };

  let posts = Map.empty<Nat, Post>();
  let replies = Map.empty<Nat, Reply>();
  var postCount = 0;
  var replyCount = 0;

  type Post = {
    id : Nat;
    number : Nat;
    title : Text;
    content : Text;
    timestamp : Int;
    replyCount : Nat;
    lastActivity : Int;
  };

  type Reply = {
    id : Nat;
    postId : Nat;
    content : Text;
    timestamp : Int;
  };

  let adminToken = "whitelist-admin-2024";

  public query ({ caller }) func listPosts() : async [Post] {
    posts.values().toArray().sort(Post.compareByLastActivity);
  };

  public query ({ caller }) func getPost(id : Nat) : async {
    post : Post;
    replies : [Reply];
  } {
    let post = switch (posts.get(id)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };

    let postReplies = replies.values().toArray().filter(
      func(reply) {
        reply.postId == id;
      }
    );

    { post; replies = postReplies };
  };

  public shared ({ caller }) func createPost(token : Text, title : Text, content : Text) : async Nat {
    if (token != adminToken) { Runtime.trap("Invalid token") };
    if (title.size() == 0) { Runtime.trap("Title cannot be empty") };
    if (content.size() == 0) { Runtime.trap("Content cannot be empty") };

    postCount += 1;
    let now = Time.now();
    let post : Post = {
      id = postCount;
      number = postCount;
      title;
      content;
      timestamp = now;
      replyCount = 0;
      lastActivity = now;
    };
    posts.add(postCount, post);
    postCount;
  };

  public shared ({ caller }) func createReply(token : Text, postId : Nat, content : Text) : async Nat {
    if (token != adminToken) { Runtime.trap("Invalid token") };
    if (content.size() == 0) { Runtime.trap("Content cannot be empty") };

    let post = switch (posts.get(postId)) {
      case (null) { Runtime.trap("Post not found") };
      case (?post) { post };
    };

    replyCount += 1;
    let now = Time.now();
    let reply : Reply = { id = replyCount; postId; content; timestamp = now };
    replies.add(replyCount, reply);

    let updatedPost : Post = {
      id = post.id;
      number = post.number;
      title = post.title;
      content = post.content;
      timestamp = post.timestamp;
      replyCount = post.replyCount + 1;
      lastActivity = now;
    };
    posts.add(postId, updatedPost);
    replyCount;
  };
};
