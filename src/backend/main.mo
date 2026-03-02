import Array "mo:core/Array";
import Map "mo:core/Map";
import Nat "mo:core/Nat";
import Float "mo:core/Float";
import Text "mo:core/Text";
import Principal "mo:core/Principal";
import Runtime "mo:core/Runtime";
import Time "mo:core/Time";
import Int "mo:core/Int";
import Prim "mo:prim";
import AccessControl "./authorization/access-control";

actor {
  public type Product = {
    id : Nat;
    name : Text;
    description : Text;
    category : Text;
    price : Nat;
    sizes : [Text];
    imageUrl : Text;
    stock : Nat;
    rating : Float;
    reviewCount : Nat;
  };

  public type CartItem = {
    productId : Nat;
    size : Text;
    quantity : Nat;
  };

  public type OrderItem = {
    productId : Nat;
    name : Text;
    size : Text;
    quantity : Nat;
    price : Nat;
  };

  public type Order = {
    id : Nat;
    buyerId : Principal;
    items : [OrderItem];
    totalAmount : Nat;
    status : Text;
    createdAt : Int;
  };

  let accessControlState = AccessControl.initState();
  var nextProductId : Nat = 1;
  var nextOrderId : Nat = 1;
  let products = Map.empty<Nat, Product>();
  let carts = Map.empty<Principal, [CartItem]>();
  let orders = Map.empty<Nat, Order>();
  var seeded : Bool = false;

  public shared ({ caller }) func _initializeAccessControlWithSecret(userSecret : Text) : async () {
    switch (Prim.envVar<system>("CAFFEINE_ADMIN_TOKEN")) {
      case (null) { Runtime.trap("CAFFEINE_ADMIN_TOKEN not set") };
      case (?adminToken) {
        AccessControl.initialize(accessControlState, caller, adminToken, userSecret);
      };
    };
  };

  public query ({ caller }) func getCallerUserRole() : async AccessControl.UserRole {
    AccessControl.getUserRole(accessControlState, caller);
  };

  public shared ({ caller }) func assignCallerUserRole(user : Principal, role : AccessControl.UserRole) : async () {
    AccessControl.assignRole(accessControlState, caller, user, role);
  };

  public query ({ caller }) func isCallerAdmin() : async Bool {
    AccessControl.isAdmin(accessControlState, caller);
  };

  public shared func seedProducts() : async () {
    if (seeded) return;
    seeded := true;
    let data : [(Text, Text, Text, Nat, [Text], Text, Nat, Float, Nat)] = [
      ("Men's Classic Polo T-Shirt", "Premium cotton polo t-shirt with ribbed collar. Perfect for casual and semi-formal occasions.", "Men", 79900, ["S", "M", "L", "XL", "XXL"], "https://images.unsplash.com/photo-1581655353564-df123a1eb820?w=400&q=80", 150, 4.3, 892),
      ("Men's Slim Fit Jeans", "Stretch denim slim fit jeans with 5-pocket styling.", "Men", 159900, ["28", "30", "32", "34", "36"], "https://images.unsplash.com/photo-1542272604-787c3835535d?w=400&q=80", 80, 4.5, 1243),
      ("Men's Casual Blazer", "Lightweight blazer perfect for office or casual outings.", "Men", 329900, ["S", "M", "L", "XL"], "https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=400&q=80", 40, 4.4, 567),
      ("Women's Floral Kurti", "Beautiful floral printed kurti with 3/4 sleeves.", "Women", 89900, ["XS", "S", "M", "L", "XL"], "https://images.unsplash.com/photo-1583391733956-6c78276477e2?w=400&q=80", 120, 4.6, 2134),
      ("Women's Wrap Dress", "Elegant wrap dress with flowy fabric. Ideal for parties.", "Women", 179900, ["XS", "S", "M", "L"], "https://images.unsplash.com/photo-1572804013427-4d7ca7268217?w=400&q=80", 60, 4.7, 987),
      ("Women's Denim Jacket", "Classic denim jacket with button closure.", "Women", 189900, ["XS", "S", "M", "L", "XL"], "https://images.unsplash.com/photo-1548712704-2a40f73c3723?w=400&q=80", 55, 4.5, 732),
      ("Kids' Cartoon T-Shirt", "Fun cartoon printed t-shirt made with soft 100% cotton.", "Kids", 39900, ["2-3Y", "4-5Y", "6-7Y", "8-9Y", "10-11Y"], "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&q=80", 200, 4.4, 654),
      ("Kids' Denim Dungaree", "Comfortable denim dungaree with adjustable straps.", "Kids", 89900, ["2-3Y", "4-5Y", "6-7Y", "8-9Y"], "https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=400&q=80", 90, 4.3, 423),
      ("Leather Belt", "Genuine leather belt with metal buckle.", "Accessories", 49900, ["S", "M", "L", "XL"], "https://images.unsplash.com/photo-1624222247344-550fb60583dc?w=400&q=80", 300, 4.2, 1567),
      ("Canvas Tote Bag", "Spacious canvas tote bag with inner pockets.", "Accessories", 59900, ["One Size"], "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80", 250, 4.5, 876),
      ("Men's Track Pants", "Comfortable track pants with elastic waistband.", "Men", 99900, ["S", "M", "L", "XL", "XXL"], "https://images.unsplash.com/photo-1594938298603-c8148c4b5a0a?w=400&q=80", 100, 4.2, 445),
      ("Women's Crop Top", "Trendy crop top with ruched detailing.", "Women", 69900, ["XS", "S", "M", "L"], "https://images.unsplash.com/photo-1594938374182-9c7d3b3b3a90?w=400&q=80", 130, 4.1, 678),
    ];
    for ((name, desc, cat, price, sizes, imageUrl, stock, rating, reviewCount) in data.vals()) {
      products.add(nextProductId, { id = nextProductId; name; description = desc; category = cat; price; sizes; imageUrl; stock; rating; reviewCount });
      nextProductId += 1;
    };
  };

  public query func getProducts() : async [Product] {
    Array.fromIter(products.values());
  };

  public query func getProductById(id : Nat) : async ?Product {
    products.get(id);
  };

  public query func getProductsByCategory(category : Text) : async [Product] {
    Array.fromIter(products.values()).filter(func(p : Product) : Bool { p.category == category });
  };

  public query func searchProducts(q : Text) : async [Product] {
    let lower = q.toLower();
    Array.fromIter(products.values()).filter(func(p : Product) : Bool {
      p.name.toLower().contains(#text lower) or p.category.toLower().contains(#text lower)
    });
  };

  public shared ({ caller }) func addProduct(name : Text, description : Text, category : Text, price : Nat, sizes : [Text], imageUrl : Text, stock : Nat) : async Nat {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    let id = nextProductId;
    products.add(id, { id; name; description; category; price; sizes; imageUrl; stock; rating = 0.0; reviewCount = 0 });
    nextProductId += 1;
    id;
  };

  public shared ({ caller }) func updateProduct(id : Nat, name : Text, description : Text, category : Text, price : Nat, sizes : [Text], imageUrl : Text, stock : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (products.get(id)) {
      case (null) { false };
      case (?ex) {
        products.add(id, { id; name; description; category; price; sizes; imageUrl; stock; rating = ex.rating; reviewCount = ex.reviewCount });
        true;
      };
    };
  };

  public shared ({ caller }) func deleteProduct(id : Nat) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (products.get(id)) {
      case (null) { false };
      case (?_) { products.remove(id); true };
    };
  };

  public query ({ caller }) func getCart() : async [CartItem] {
    if (caller.isAnonymous()) return [];
    switch (carts.get(caller)) { case (null) { [] }; case (?items) { items } };
  };

  public shared ({ caller }) func addToCart(productId : Nat, size : Text, quantity : Nat) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Must be logged in");
    switch (products.get(productId)) { case (null) { return false }; case (?_) {} };
    let existing = switch (carts.get(caller)) { case (null) { [] }; case (?i) { i } };
    let found = existing.find(func(item : CartItem) : Bool { item.productId == productId and item.size == size });
    let updated = switch (found) {
      case (?_) {
        existing.map(func(item : CartItem) : CartItem {
          if (item.productId == productId and item.size == size) { { productId = item.productId; size = item.size; quantity = item.quantity + quantity } }
          else { item }
        });
      };
      case (null) {
        let ni : CartItem = { productId; size; quantity };
        Array.tabulate(existing.size() + 1, func(i : Nat) : CartItem { if (i < existing.size()) existing[i] else ni });
      };
    };
    carts.add(caller, updated);
    true;
  };

  public shared ({ caller }) func updateCartItem(productId : Nat, size : Text, quantity : Nat) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Must be logged in");
    let existing = switch (carts.get(caller)) { case (null) { return false }; case (?i) { i } };
    let updated = if (quantity == 0) {
      existing.filter(func(item : CartItem) : Bool { not (item.productId == productId and item.size == size) });
    } else {
      existing.map(func(item : CartItem) : CartItem {
        if (item.productId == productId and item.size == size) { { productId = item.productId; size = item.size; quantity } }
        else { item }
      });
    };
    carts.add(caller, updated);
    true;
  };

  public shared ({ caller }) func removeFromCart(productId : Nat, size : Text) : async Bool {
    if (caller.isAnonymous()) Runtime.trap("Must be logged in");
    let existing = switch (carts.get(caller)) { case (null) { return false }; case (?i) { i } };
    carts.add(caller, existing.filter(func(item : CartItem) : Bool { not (item.productId == productId and item.size == size) }));
    true;
  };

  public shared ({ caller }) func clearCart() : async () {
    if (caller.isAnonymous()) Runtime.trap("Must be logged in");
    carts.add(caller, []);
  };

  public shared ({ caller }) func placeOrder() : async Nat {
    if (caller.isAnonymous()) Runtime.trap("Must be logged in");
    let cartItems = switch (carts.get(caller)) {
      case (null) { Runtime.trap("Cart is empty") };
      case (?items) { if (items.size() == 0) Runtime.trap("Cart is empty"); items };
    };
    var ois : [OrderItem] = [];
    var total : Nat = 0;
    for (ci in cartItems.vals()) {
      switch (products.get(ci.productId)) {
        case (null) { Runtime.trap("Product not found") };
        case (?p) {
          if (p.stock < ci.quantity) Runtime.trap("Insufficient stock for: " # p.name);
          let oi : OrderItem = { productId = ci.productId; name = p.name; size = ci.size; quantity = ci.quantity; price = p.price };
          ois := Array.tabulate(ois.size() + 1, func(i : Nat) : OrderItem { if (i < ois.size()) ois[i] else oi });
          total += p.price * ci.quantity;
          products.add(p.id, { id = p.id; name = p.name; description = p.description; category = p.category; price = p.price; sizes = p.sizes; imageUrl = p.imageUrl; stock = p.stock - ci.quantity; rating = p.rating; reviewCount = p.reviewCount });
        };
      };
    };
    let orderId = nextOrderId;
    orders.add(orderId, { id = orderId; buyerId = caller; items = ois; totalAmount = total; status = "Pending"; createdAt = Time.now() });
    nextOrderId += 1;
    carts.add(caller, []);
    orderId;
  };

  public query ({ caller }) func getMyOrders() : async [Order] {
    if (caller.isAnonymous()) return [];
    Array.fromIter(orders.values()).filter(func(o : Order) : Bool { Principal.equal(o.buyerId, caller) });
  };

  public query ({ caller }) func getAllOrders() : async [Order] {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    Array.fromIter(orders.values());
  };

  public shared ({ caller }) func updateOrderStatus(orderId : Nat, status : Text) : async Bool {
    if (not AccessControl.isAdmin(accessControlState, caller)) Runtime.trap("Unauthorized");
    switch (orders.get(orderId)) {
      case (null) { false };
      case (?o) {
        orders.add(orderId, { id = o.id; buyerId = o.buyerId; items = o.items; totalAmount = o.totalAmount; status; createdAt = o.createdAt });
        true;
      };
    };
  };
};
