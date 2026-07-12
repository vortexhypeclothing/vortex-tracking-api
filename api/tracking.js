export default async function handler(req, res) {

  const { pedido } = req.query;

  if (!pedido) {
    return res.status(400).json({
      error: "Pedido requerido"
    });
  }

  const SHOP = process.env.SHOPIFY_STORE;
  const TOKEN = process.env.SHOPIFY_TOKEN;

  const query = `
  {
    orders(first:1, query:"name:${pedido}") {
      edges {
        node {
          name
          displayFulfillmentStatus

          fulfillments(first:1){
            trackingInfo{
              number
              url
            }
          }

          lineItems(first:1){
            edges{
              node{
                title
              }
            }
          }

        }
      }
    }
  }
  `;

  const response = await fetch(

    `https://${SHOP}/admin/api/2025-01/graphql.json`,

    {

      method:"POST",

      headers:{
        "Content-Type":"application/json",
        "X-Shopify-Access-Token":TOKEN
      },

      body:JSON.stringify({query})

    }

  );

  const json = await response.json();

  const order =
    json.data.orders.edges[0]?.node;

  if(!order){

    return res.status(404).json({

      encontrado:false

    });

  }

  return res.status(200).json({

    encontrado:true,

    pedido:order.name,

    estado:order.displayFulfillmentStatus,

    producto:order.lineItems.edges[0].node.title,

    tracking:

      order.fulfillments[0]?.trackingInfo[0]?.number ||

      null,

    tracking_url:

      order.fulfillments[0]?.trackingInfo[0]?.url ||

      null

  });

}
