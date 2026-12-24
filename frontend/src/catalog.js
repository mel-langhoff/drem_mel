// Portfolio is separate from confirmed stock. Only add a shop item after confirming availability,
// price and a valid Stripe Payment Link. For one-off pieces, set the purchase limit in Stripe.
const artworks = [
{id:"dylan",title:"Bob Dylan",category:"Glass",material:"Ruby red glass · 6 × 4 in.",alt:"Hand-engraved portrait of Bob Dylan playing guitar on ruby red glass"},
{id:"hendrix",title:"Jimi Hendrix",category:"Glass",material:"Burgundy glass · 6 × 4 in.",alt:"Hand-engraved portrait of Jimi Hendrix playing guitar on burgundy glass"},
{id:"mercantile",title:"Jamestown Mercantile",category:"Glass",material:"Cobalt blue glass · 4 × 6 in.",alt:"Hand-engraved view of the Jamestown Mercantile storefront"},
{id:"biggie",title:"The Notorious B.I.G.",category:"Glass",material:"Teal glass",alt:"Hand-engraved portrait of The Notorious B.I.G. wearing a crown on teal glass"},
{id:"francis",title:"Francis",category:"Glass",material:"Green glass",alt:"Hand-engraved portrait of Francis the cat on green glass"},
{id:"marlee",title:"Marlee",category:"Glass",material:"Teal glass",alt:"Hand-engraved portrait of Marlee the dog resting on a cushion"},
{id:"fronds",title:"Fern Fronds",category:"Glass",material:"Green glass tumblers",alt:"Pair of green glass tumblers with hand-engraved fern fronds"},
{id:"amber",title:"Amber Acoustic Portrait",category:"Glass",material:"Amber glass",alt:"Hand-engraved musician playing guitar at a microphone on amber glass"},
{id:"selfie",title:"Self-Portrait",category:"Glass",material:"Blue glass",alt:"Hand-engraved self-portrait on blue glass wearing a protective respirator"},
{id:"bone",title:"From Bone to Buck",category:"Pyrography",material:"Hand-burned natural bone",alt:"Hand-burned deer portrait on natural bone"}
];
const products = [];
// Example schema: {id:"fronds",title:"Fern Fronds",price:35,photo:"assets/fronds.webp",paymentUrl:"https://buy.stripe.com/YOUR_REAL_LINK",sold:false}
export {artworks, products};
