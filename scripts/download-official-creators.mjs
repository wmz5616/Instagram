import fs from "fs";
import path from "path";

const BASE_DIR = path.join(process.cwd(), "public", "uploads", "seed");

const DOWNLOADS = [
  // Avatars
  {
    dest: "avatars/jennie.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.2885-19/465026270_2476035275935115_1487441637390949455_n.jpg?_nc_cat=1&ig_cache_key=GN68txuLzRLj8MsIAE8c0NRJdKQUbkULAAAB0j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy45MjkuQzMifQ%3D%3D&_nc_ohc=Efe8GBPh_rMQ7kNvwH6YeIe&_nc_oc=AdrSxHAZ7q8OcIVZmD9x_fkR9D7MxP9CbEWxMpYb1JZznrTfAy0MFlQaSPVXOaJ-lz8&_nc_zt=24&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_ss=7f7a8&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQVer92gSdf2MUjD4ohVjQUgtfbO448heJbHv8HLG8G9AA&oe=6B215AA2",
  },
  {
    dest: "avatars/wonyoung.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.2885-19/488363687_1574755376534715_9197170046252934066_n.jpg?_nc_cat=1&ig_cache_key=GKfWGx27lNNOO5gFALLjxKlt6aJ-bkULAAAB0j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=Oki-B9oOwl4Q7kNvwHtCEcX&_nc_oc=AdrgCCEuowQzdn19SrCIf_O8sOD2XnLuuiD_6NBD8RFopM7kK4DspAUReYh4Byqnokc&_nc_zt=24&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_ss=7f7a8&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQWTIpGIwfA-TqxGKcj0t24vsAKBKty3YztUy6lJxDbGXw&oe=6B217E5A",
  },
  {
    dest: "avatars/karina.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.2885-19/400361343_719241026793611_5307435813516175705_n.jpg?_nc_cat=1&ig_cache_key=GH8H3ReL8OhZJY4CAFlp0ZzAzKdJbkULAAAB0j-ccb7-5&ccb=7-5&_nc_sid=669407&efg=eyJ2ZW5jb2RlX3RhZyI6InByb2ZpbGVfcGljLnd3dy4xMDgwLkMzIn0%3D&_nc_ohc=1CDV2xWYtmAQ7kNvwEEOfU1&_nc_oc=Adp77s2BXQ9LfzCsDCFElQDKHvbXV4aeSkdI1Jt13pwhoG9WSfdTgNia54bRMk8ShGM&_nc_zt=24&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_ss=7f7a8&_nc_ct=FQQ1Ciw8FQIVAgAAAA&oh=00_AQUD7fI9pPfs_6pBtu1X-nDVuUyhvPubCXmGXZUOVyPtvg&oe=6B218325",
  },

  // Wonyoung posts
  {
    dest: "posts/wonyoung-1a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/951770265_18136192886587664_148968700321031620_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0ODgzMzI1NjY3Mjg1ODkzMg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA3Mi5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=JG1oza9lHkcQ7kNvwEFl00C&_nc_oc=AdpFO7ymdqBTggi0uTcW8Yee7Ogn-5-4HIYNrQA_uM6tKdwefbwY5gkM4gUM2FiBS74&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=clB8bwyRmNFL3rBhs4wB_w&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQW-ZUt1oiRsHhou9jVf4skkokU0wTv6069pN2eMS-mB9w&oe=6B215E05",
  },
  {
    dest: "posts/wonyoung-1b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/952202423_18136192922587664_336717990470082100_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0ODgzMzI2MDY2NTc4NTM0Nw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA3Mi5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=eMMIsHkJjEkQ7kNvwENK5QZ&_nc_oc=AdqLZGo06eGTYNeadr6QyoYUc9rA9zB56C__fD-MDKKl6nfKBAD39H2yEa6VJ44r7-g&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=clB8bwyRmNFL3rBhs4wB_w&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQUs96Q_bl7JG1TkIfEAKOr5NmdoFM0aLoO2WCDUXo0tew&oe=6B2180BB",
  },
  {
    dest: "posts/wonyoung-2a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/952327519_18136183760587664_694539366775504767_n.jpg?stp=dst-jpg_e35_p1080x1080_tt6&_nc_cat=1&ig_cache_key=NDA0ODc3ODUwNzc0MzIzNDcxMg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMjcxNi5zZHIucmVndWxhcl9waG90by5DMy5fQyJ9&_nc_ohc=j0cPvFvPxpMQ7kNvwEYbDRf&_nc_oc=Adq0lPi3AQvqBFP0_1xget6YmWNdRcPXuFy-f_ZXnveclIET_oRr0YK4mEcFaQ2QNcI&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=o_nllsdUdw7cEkDS8Cd4Fw&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQUv_ZZmnrAWtBNFTr5tEnX9pIbI1LTcAJ9qMKenKWoRDw&oe=6B2163E7",
  },
  {
    dest: "posts/wonyoung-2b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/950038247_18136183823587664_1027914749231882879_n.jpg?stp=dst-jpg_e35_s1080x1080_tt6&_nc_cat=1&ig_cache_key=NDA0ODc3ODU0NzQwNDcwNDIzMw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNDA5Ni5zZHIucmVndWxhcl9waG90by5DMy5fZSJ9&_nc_ohc=GpcRra8xHPAQ7kNvwGclmTe&_nc_oc=AdqzsJfGwQTNNqJQatJ5PRETrgO_xo8soru2n3VSEtk9Ff6rcbqewjZbUPP1s3z1HxY&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=o_nllsdUdw7cEkDS8Cd4Fw&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXycR-7Ta-nZixJft0xfTmsbNtg008NBQR15TVdmXqs3g&oe=6B2163F0",
  },
  {
    dest: "posts/wonyoung-3a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/950558111_18136004753587664_1123458943530924598_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0NzY1OTAwMzAxMzYxNjE3Ng%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=ZZ2zE-wUR0IQ7kNvwFOvbdd&_nc_oc=AdrGhLbQh0whPb7CfvlroKy0GdK-ELwhSz0zLJaafJyqWp9ICNwyBVB5s2MeHB3A5Ic&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=rn07Liu6tCLUVW3_Oy3Q0A&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWB-lrviiSzyn4pexyckLq41TSra3hoB0ApxxA4I-G1AA&oe=6B21682F",
  },
  {
    dest: "posts/wonyoung-3b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/946642433_18136004741587664_5657185267375463912_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0NzY1OTAwNTY0NzU2Mjg1OQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMjI3My5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=_l-3mKPsldIQ7kNvwEMFg9j&_nc_oc=Adokp6C0kQdIwticw88Sbz70sSbA_lFj_BmMYusKBICBpzX-h45UQIq1ys6kIRZLYTU&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=rn07Liu6tCLUVW3_Oy3Q0A&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQUI6J1vAirul7MzxiKlBbQnzDu0lExyvZZihhNPkbUtDw&oe=6B218BF7",
  },
  {
    dest: "posts/wonyoung-4a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/944711051_18135984359587664_2847951940571840738_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0NzU1MjU3NzQ5ODk1NDI5MA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=DYuZniCeu9AQ7kNvwEVMqoQ&_nc_oc=Adqz-bb7H78fXXYDEmYakPHdR26bVrjWxnsg9l6S-dt5LzGBPcha9SgJsIQFOVGkQS0&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=3gUGAmQ_RtsaXI_raShZCQ&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXiwUb6a5s5lrRagt72nRxC7GWpttUsWb_FrPfizlS6Yg&oe=6B215F73",
  },
  {
    dest: "posts/wonyoung-4b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/946619328_18135984377587664_413024527592640252_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&_nc_map=urlgen_bucketless&ig_cache_key=NDA0NzU1MjU4MzA3NzI4ODQyOA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=uRuF64A46JEQ7kNvwEiU5tu&_nc_oc=Adpr_DXC0geNAw-e_aCcFKqgwLVjhbQ0tDFCpzIIn79WvMebzXU6jM8ZQJVylRE3_y0&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=3gUGAmQ_RtsaXI_raShZCQ&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQVALXBMFjr0W01QA7BKDWUdC-gnz9SHpm2KEUzZFFGnww&oe=6B21789C",
  },
  {
    dest: "posts/wonyoung-5.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/936994088_18135558131587664_3691662746900909502_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=106&_nc_map=urlgen_bucketless&ig_cache_key=NDA0NDYwNzg0OTI0NTY5MDIwNg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA3Mi5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=rK0OLUo8YwwQ7kNvwG2pCcz&_nc_oc=AdriCCGuyTWpXmK2wRDHkaXiutJ1thQ-nZkMqErvIfmeAOv-avBx3XmA0NwtFz0sXbY&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=N_qRZGvZtKetbo6jAFCEaQ&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXeb9qkSSvx4x25u7H5FUnCQ4NXfYbAwWyzZ_z5RFYLqg&oe=6B215E0B",
  },
  {
    dest: "posts/wonyoung-6.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/939789711_18135348374587664_5480727304582543905_n.jpg?stp=dst-jpg_e35_p1080x1080_tt6&_nc_cat=1&ig_cache_key=NDA0MzE4NzA0OTQzOTIwODAzNg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA5Mi5zZHIucmVndWxhcl9waG90by5DMy5fUyJ9&_nc_ohc=KnfnBQuMcbcQ7kNvwGLOEiX&_nc_oc=AdqzCcHn1q30vWkHwu_D24cYUKAXGhbuPW8O9oVHU8G8ZDSQJjG1hif_vGa-SStkCeA&_nc_ad=z-m&_nc_cid=0&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=fw7_0w52aNvxsuSWIRrSbw&_nc_ss=7a32e&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQVwRCysgmklDDy9L8j2mkKj1ZN61mIcbbApdBrMUHLyDg&oe=6B217546",
  },

  // Jennie posts
  {
    dest: "posts/jennie-1.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/952285690_3659334847559274_506533479527286798_n.jpg?stp=dst-jpg_e15_tt6&_nc_cat=1&ig_cache_key=NDA0ODM4MDg3OTI0OTEzODgzODM2NTkzMzQ4NDA4OTI2MDg%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNMSVBTLnhwaWRyLjEyMTYuc2RyLnZpZGVvX3VzZXJfdXBsb2FkZWRfdGh1bWJuYWlsLkMzLkFIIn0%3D&_nc_ohc=jVjvtJoEEtEQ7kNvwGmsQZ_&_nc_oc=AdpKb3Adg8YVTn-V-lqCXGge0SUEobgIEn2YXRK789-NkHLYt8dHwoB-u7HgXc8Wqig&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=haoBdJfoHjRocPhynn4BXA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUMJQQAAAA&oh=00_AQVkLv89-7tM6sNd_xwS59lci1TfdcD5_qQCaVnAkdvydg&oe=6B218C1D",
  },
  {
    dest: "posts/jennie-2a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/932338641_18425479411233629_8089230340793444369_n.jpg?stp=dst-jpegr_e35_tt6&_nc_cat=1&ig_cache_key=NDA0MDM5OTYwMDY2NTczNjUzNg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA4OC5oZHIucmVndWxhcl9waG90by5DMy5FeiJ9&_nc_ohc=BsK2YtV4WgkQ7kNvwFJYjHH&_nc_oc=AdpbeXqyKKmqdtA9_CvQYp1SLjRVneMqDPwrunWleCUIVrMMCYy_U-ZcGCsd2DKuzyg&_nc_zt=23&se=-1&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=PKz90DZVY8Mt1iClsr311Q&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQIAAAA&oh=00_AQWvvlU8jJAAWgdW0HhCcPQpYR0Fk4NSiLwS72yVKzRTtw&oe=6B217780",
  },
  {
    dest: "posts/jennie-2b.jpg",
    url: "https://scontent-lax3-2.cdninstagram.com/v/t51.82787-15/936959700_18425479426233629_2282608833902816833_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=106&_nc_map=urlgen_bucketless&ig_cache_key=NDA0MDM5OTYwMjIyNTk4NDQ0NQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzA4OC5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=kaf4tWxTZf0Q7kNvwEPnygx&_nc_oc=Adp5KP-vebH5g35zIiWN0W82MX_lqF4BQykN1FG1XmztYW6iAVqULbzsMkZ0f1ZMrA8&_nc_zt=23&_nc_ht=scontent-lax3-2.cdninstagram.com&_nc_gid=PKz90DZVY8Mt1iClsr311Q&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWOtXu-9vW1rzRXjQMbby8DOjcme22qSdBSQNKBQ3s5UQ&oe=6B2187B1",
  },
  {
    dest: "posts/jennie-3a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/885211291_18421702510233629_3038835428959505850_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDAyMjUzNzk1NzUzMzE2ODUyNw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNDA5Ni5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=-GMRAUjXtjMQ7kNvwEF9A4w&_nc_oc=AdoWiJ-EaBi0QR0Q8pdwFX0gpiDPw0Xkx1_jOEPmabLE0-yJ3quL3um2mzFZha3CKD0&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=wpa762FcuMcp7-gPtIkMKg&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQVAI2rjZp2WHbXwJLEhVK97HwH1zpNs4-0zQnS9TqvnAA&oe=6B217099",
  },
  {
    dest: "posts/jennie-3b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/885224105_18421702420233629_1169301802722735318_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=107&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMjUzNzk1MzQwNTk4NDc3MA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNDA5Ni5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=eYmsFFKRUukQ7kNvwH1uCrc&_nc_oc=AdptjyO3MnzJhAKM4XHsEASWItpCz9J1JDylvmCrABZTZs8MO78O9sUIqP3lVM91mSY&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=wpa762FcuMcp7-gPtIkMKg&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXZwJl5XeKCNSsX1JC1InMSaJnC-yV4UcDfMbv1Nuc0xg&oe=6B217CEF",
  },
  {
    dest: "posts/jennie-4a.jpg",
    url: "https://scontent-lax3-2.cdninstagram.com/v/t51.82787-15/883558507_18421446694233629_864723023151864981_n.jpg?stp=dst-jpegr_e35_tt6&_nc_cat=111&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMTI4NzA2MTQ1OTEyNTgxNw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMTY3NS5oZHIucmVndWxhcl9waG90by5DMy5DVCJ9&_nc_ohc=RLbRw4snV5oQ7kNvwHiO6Wy&_nc_oc=AdqHY1_gx2ymyTyeSuwYB6QUsIwPwDLPjUadF6Dp7EE4CvFYAUCBOMie_TlgLkQnU18&_nc_zt=23&se=-1&_nc_ht=scontent-lax3-2.cdninstagram.com&_nc_gid=a38ndOf7FxTsybzigA52PA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQIAAAA&oh=00_AQWEv2UbuDXyFWTgYmMsOMTAyxroF_z3811CK1LzBqFXqg&oe=6B218137",
  },
  {
    dest: "posts/jennie-4b.jpg",
    url: "https://scontent-lax3-2.cdninstagram.com/v/t51.82787-15/883559119_18421446718233629_5080959918227310205_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMTI4NzA2NjY5MzU5MjMxNg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=Fx7tT4h7_LQQ7kNvwE41I4z&_nc_oc=Adp03cxECY4-gjC-tK3uwdL4xd1zOaeP9A7ASnzpEOLk5_1bqLTrgWid9fC0Ijzq2UI&_nc_zt=23&_nc_ht=scontent-lax3-2.cdninstagram.com&_nc_gid=a38ndOf7FxTsybzigA52PA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQW5l-_zQZ1TrY1DSsJuiCjiVJGWCLmXr_9oFcqTNPfeiw&oe=6B217557",
  },
  {
    dest: "posts/jennie-5a.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/883559039_18421262422233629_1175341812315094285_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=110&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMDQ5ODExMTEyMzQ1Mjg2OQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=F9QXSxPpNiMQ7kNvwF7cF_V&_nc_oc=AdqmyOaw0sbqDNMR75bK3NWvRKMz-84mQ1ZBdfqLtwCs-s2AkzeiWPLzkx---HTNwNM&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=BxOW8JXwMP7YGT8h18tsyQ&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQVLRu-vOLVTUa7BZzVZnzcMpN75ex95xp8GI9TWXysPCA&oe=6B218E9D",
  },
  {
    dest: "posts/jennie-5b.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/883558348_18421262410233629_3556813097840057182_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=111&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMDQ5ODExMzAyNzY1OTExNg%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNzI4LnNkci5yZWd1bGFyX3Bob3RvLkMzLkFTIn0%3D&_nc_ohc=liVkMCHK1_YQ7kNvwGS2YlC&_nc_oc=AdrhD0-03KxkI21s2lXHkrDUtYR7jeogCA7FSc6gg4ug9rS5FOwrTdoTQ0ap03j9xYo&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=BxOW8JXwMP7YGT8h18tsyQ&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWyTei3WXeKwmf7u0uuMVvKPp6i1g0_e6HTQasIJ2Pyvg&oe=6B218EBD",
  },
  {
    dest: "posts/jennie-6.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/874775058_18420853870233629_849543770874042110_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDAxODgzMTIyMjIwNTI4NzQzMw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMjU5NC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=0id6gQHSm7sQ7kNvwEHy3nt&_nc_oc=AdrbFvZArJhNWukr9ig37EBPMnJ7t99MlCh-GkPkHZCBP0_6yzhLmNleCgq0KYO7Zd0&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=haoBdJfoHjRocPhynn4BXA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQV5GYlZk7V-SVYo0RP8mCHhk0FYHpwY4pjNHP3VZdhR5g&oe=6B21896B",
  },

  // Karina posts
  {
    dest: "posts/karina-1a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/943162015_18026040272976805_5165742982325532674_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=1&ig_cache_key=NDA0NDcxMTIxNTA2MTU3OTQ3NA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMTQ0MC5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=axaLJG0nZksQ7kNvwFhjkM8&_nc_oc=AdqAAbhrZ5ozHwfvPdbar5ZK0Vv3rYfRNJijbGEpjd5vwT7R0ZhHXlZh1quMCeqqyFE&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=zpTnQI8iQG3NB8Dh4MM1CA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQVNyNR6UmN0XqO2gq4BJtrpzlZR9wI4vOiuLDR5FT16KQ&oe=6B217C07",
  },
  {
    dest: "posts/karina-1b.jpg",
    url: "https://scontent-lax3-2.cdninstagram.com/v/t51.82787-15/944852019_18026040290976805_2208891894519275179_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=111&_nc_map=urlgen_bucketless&ig_cache_key=NDA0NDcxMTIxNzAwNzcyMjQ4Mw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMTQ0MC5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=L-PGziVzwqYQ7kNvwE52r1e&_nc_oc=AdrWF2WpZtTyxIkGB6278q9eQLhq9t8ud22lt985BgkNng7WfbFcPx47Kc4fvn1CfXg&_nc_zt=23&_nc_ht=scontent-lax3-2.cdninstagram.com&_nc_gid=zpTnQI8iQG3NB8Dh4MM1CA&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQUG9mIHGStd55q5TscuLbWvpuiy0wglfJCUkBYK3GY7SA&oe=6B217DBA",
  },
  {
    dest: "posts/karina-2a.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/925174465_18024982778976805_3474593807684669509_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&_nc_map=urlgen_bucketless&ig_cache_key=NDAzODIxNzEyOTk0OTEwMDg4Nw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNDA5Ni5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=x02Pq2qiRmMQ7kNvwH7UdkA&_nc_oc=AdqROTtwmmR_Si0e2ib7HDrly0qaRRAj1_HG9YHO8enUH05hW3_DIZmR-A3BJBYWSR0&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=w0qgD6zClz-MIdraXJZ_5A&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWcPPCHoeZdOtvyuk0j3Cdft__K4c_HMsbjCh0NcjO8oQ&oe=6B215C09",
  },
  {
    dest: "posts/karina-2b.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/920913038_18024982808976805_4717555669852783260_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=104&_nc_map=urlgen_bucketless&ig_cache_key=NDAzODIxNzEzMjMyMzA5ODI1MA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuNDA5Ni5zZHIucmVndWxhcl9waG90by5DMy5CTSJ9&_nc_ohc=1NYU8G79fOoQ7kNvwGVCbPh&_nc_oc=AdoxTmJIo6HjBaIt79YpIVx88eHr01j59aUsrHNKbGTeQKKU_gd0YAuuP3LzrRCWAY0&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=w0qgD6zClz-MIdraXJZ_5A&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWdURbEanj0jpGLHD-6uOQfNXRisUgRHJTdls_5w1AQ5Q&oe=6B215D6F",
  },
  {
    dest: "posts/karina-3a.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/915552165_18024079412976805_5658580374258868453_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&_nc_map=urlgen_bucketless&ig_cache_key=NDAzMzA5NDM1NzAxNTA2MzE0MQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=ImU6lxtndswQ7kNvwFjikTq&_nc_oc=AdrryhRWU5GJnby8E2jFHRKM3TIMAToi2kni47oD273Dsj2O3IeCCrrY33ipvqjztcI&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=gzN9N1P93ZaOlWL5eBPurw&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXQhyUN-2CA_Pn-xfPGGt_FpSQAbEsgAtZUEpc2cF4IfQ&oe=6B2180E3",
  },
  {
    dest: "posts/karina-3b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/907672152_18024079424976805_3224053146933845242_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=105&_nc_map=urlgen_bucketless&ig_cache_key=NDAzMzA5NDM2MTQxOTA0MTUzNQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=tBqU5-yEdKMQ7kNvwENm8q3&_nc_oc=Adov1U6DM_9qwAOYLbxW2ZslSSA_RGFW_iDWhH4Pzmkqp4pR__ChxdzNUahnOoKufnI&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=gzN9N1P93ZaOlWL5eBPurw&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWniQBz0lWmOhLTtKT3eo3mFArzD0nB7V5wbKkvrBf4Ng&oe=6B2184F7",
  },
  {
    dest: "posts/karina-4a.jpg",
    url: "https://scontent-lax3-2.cdninstagram.com/v/t51.82787-15/893822537_18022730423976805_5329817189211679624_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=107&_nc_map=urlgen_bucketless&ig_cache_key=NDAyNjY2NDM2NDE3NzI5NzQ3Nw%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=5qG6jHvnnyYQ7kNvwE5Ef8R&_nc_oc=AdrBEChAliNy8Wn5-osTglDiipvkNQXCtz-rbI9hW1NPFHAgvcGN0VF5-3ua2TmqgcM&_nc_zt=23&_nc_ht=scontent-lax3-2.cdninstagram.com&_nc_gid=0q4Mvxm9tvFMSQvVhyZ8-g&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXRX4lF33cSiKTExBBPXM0p3eNhcEsB7rcsGGR9Vj6eug&oe=6B215AB1",
  },
  {
    dest: "posts/karina-4b.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/897781606_18022730459976805_6756532151728386853_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=110&_nc_map=urlgen_bucketless&ig_cache_key=NDAyNjY2NDM5OTE2NjEzODEwNA%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=UX1dVy48pLAQ7kNvwGF5PXY&_nc_oc=AdrkQJTWeIHzj2ravf0KwT5_JJoodpRyh3RFmp3dtW0aNeWK89tzpVAv9Zobn2F9IaY&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=0q4Mvxm9tvFMSQvVhyZ8-g&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWI5JR6M8mQ5CV5M4tEpfQqepWvV3n6FF1OEFKxk2VvaQ&oe=6B217C30",
  },
  {
    dest: "posts/karina-5.jpg",
    url: "https://scontent-lax7-1.cdninstagram.com/v/t51.82787-15/888021305_18022394972976805_1032020111946200970_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=101&_nc_map=urlgen_bucketless&ig_cache_key=NDAyNTAzNjY0NDc4Nzc0OTI4MQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMTA4MS5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=WVsBtvT6n84Q7kNvwFS87NC&_nc_oc=AdpNtOLIFfBqCVypTrf-3QiBroVIpR4TEd9YyLIXHC759gc1P77GXd6gPr55dUgQbdU&_nc_zt=23&_nc_ht=scontent-lax7-1.cdninstagram.com&_nc_gid=JWJ8LupAG4T6Cyu-en1p5Q&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQXml7LOS8npRcL7BtSoyuJcm-zboevFz4bC0etxd3QO6A&oe=6B215C9C",
  },
  {
    dest: "posts/karina-6.jpg",
    url: "https://scontent-lax3-1.cdninstagram.com/v/t51.82787-15/878293375_18021979610976805_5932679114318952110_n.jpg?stp=dst-jpg_e35_tt6&_nc_cat=109&_nc_map=urlgen_bucketless&ig_cache_key=NDAyMjg4MzEyODMyMTQyMTExMQ%3D%3D.3-ccb7-5&ccb=7-5&_nc_sid=58cdad&efg=eyJ2ZW5jb2RlX3RhZyI6IkNBUk9VU0VMX0lURU0ueHBpZHIuMzAyNC5zZHIucmVndWxhcl9waG90by5DMy5BUyJ9&_nc_ohc=Oso73rXJwccQ7kNvwGI6R66&_nc_oc=AdohiyS0ogZOxGJcc1uSMXQwNC4KqKo6gaPexdz2wGaqBEZHKSd3d8v9ux91C3aSias&_nc_zt=23&_nc_ht=scontent-lax3-1.cdninstagram.com&_nc_gid=JWJ8LupAG4T6Cyu-en1p5Q&_nc_ss=7f7a8&_nc_ct=FQQlABUKLDwVCBUCJQQAAAA&oh=00_AQWBs2QsI1R9iwwnaGwCaszAXI7CEW5TLv2z-gEMVE5wLg&oe=6B2183DA",
  },
];

async function run() {
  fs.mkdirSync(path.join(BASE_DIR, "avatars"), { recursive: true });
  fs.mkdirSync(path.join(BASE_DIR, "posts"), { recursive: true });

  let ok = 0;
  let fail = 0;
  for (const item of DOWNLOADS) {
    const outPath = path.join(BASE_DIR, item.dest);
    try {
      const res = await fetch(item.url, {
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
          Referer: "https://www.instagram.com/",
        },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1000) throw new Error(`Too small: ${buf.length} bytes`);
      fs.writeFileSync(outPath, buf);
      ok++;
      console.log(`OK  ${item.dest} (${(buf.length / 1024).toFixed(1)} KB)`);
    } catch (err) {
      fail++;
      console.error(`ERR ${item.dest}: ${err.message}`);
    }
  }
  console.log(`Done: ${ok} succeeded, ${fail} failed.`);
  if (fail > 0) process.exit(1);
}

run();
