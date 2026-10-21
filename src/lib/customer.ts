import { fetchGraphQL, GraphQLRequestError } from "@/lib/graphql";
import { getSession, basicAuthHeader, clearSession } from "@/lib/session";
import { normalizeOrderStatus, type CustomerAddress, type OrderSummary } from "@/lib/order";

export interface CustomerDashboard {
  id: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
  orders: OrderSummary[];
}

const ADDRESS_FIELDS = `
  firstName
  lastName
  address1
  address2
  city
`;

const DASHBOARD_QUERY = `
  query CustomerDashboard {
    customer {
      id
      firstName
      lastName
      displayName
      email
      orders(first: 20) {
        nodes {
          databaseId
          orderNumber
          date
          datePaid
          status
          total
          totalRaw: total(format: RAW)
          paymentMethod
          paymentMethodTitle
          shipping { ${ADDRESS_FIELDS} }
          billing { ${ADDRESS_FIELDS} }
          shippingLines {
            nodes { methodTitle }
          }
          lineItems {
            nodes { productId quantity }
          }
        }
      }
    }
  }
`;

interface RawOrder {
  databaseId: number;
  orderNumber: string;
  date: string;
  datePaid: string | null;
  status: string;
  total: string;
  totalRaw: string;
  paymentMethod: string | null;
  paymentMethodTitle: string;
  shipping: CustomerAddress;
  billing: CustomerAddress;
  shippingLines: { nodes: { methodTitle: string }[] };
  lineItems: { nodes: { productId: number; quantity: number }[] };
}

interface DashboardQueryResult {
  customer: {
    id: string;
    firstName: string | null;
    lastName: string | null;
    displayName: string | null;
    email: string | null;
    orders: { nodes: RawOrder[] };
  } | null;
}

const ORDER_AGAIN_ELIGIBLE_STATUSES = new Set(["COMPLETED"]);

function deliveryAddress(order: RawOrder, locale: "uk" | "ru"): string {
  const address = order.shipping.address1 ? order.shipping : order.billing;
  const parts = [address.city, address.address1, address.address2].filter(Boolean);

  return parts.length > 0 ? parts.join(", ") : locale === "ru" ? "Адрес доставки не указан" : "Адресу доставки не вказано";
}

function mapOrder(order: RawOrder, locale: "uk" | "ru"): OrderSummary {
  const status = normalizeOrderStatus(order.status);
  return {
    databaseId: order.databaseId,
    orderNumber: order.orderNumber,
    date: order.date,
    status,
    totalHtml: order.total,
    totalAmount: order.totalRaw,
    itemCount: order.lineItems.nodes.reduce((sum, item) => sum + item.quantity, 0),
    lineItems: order.lineItems.nodes.map((item) => ({ productId: item.productId, quantity: item.quantity })),
    deliveryAddress: deliveryAddress(order, locale),
    shippingMethod: order.shippingLines.nodes[0]?.methodTitle || (locale === "ru" ? "Способ доставки уточняется" : "Спосіб доставки уточнюється"),
    paymentMethod: order.paymentMethodTitle || (locale === "ru" ? "Способ оплаты не указан" : "Спосіб оплати не вказаний"),
    isPaid: Boolean(order.datePaid),
    isBankTransfer: order.paymentMethod === "bacs",
    orderAgainEligible: ORDER_AGAIN_ELIGIBLE_STATUSES.has(status),
  };
}

export async function getCustomerDashboard(locale: "uk" | "ru" = "uk"): Promise<CustomerDashboard | null> {
  const session = await getSession();

  if (!session) return null;

  try {
    const data = await fetchGraphQL<DashboardQueryResult>(DASHBOARD_QUERY, undefined, {
      Authorization: basicAuthHeader(session),
    });

    if (!data.customer) return null;

    return {
      id: data.customer.id,
      firstName: data.customer.firstName ?? "",
      lastName: data.customer.lastName ?? "",
      displayName: data.customer.displayName ?? "",
      email: data.customer.email ?? "",
      orders: data.customer.orders.nodes.map((order) => mapOrder(order, locale)),
    };
  } catch (error) {
    if (error instanceof GraphQLRequestError) {
      // An invalid/revoked Application Password surfaces here as a WPGraphQL
      // auth error rather than an HTTP 401 (WPGraphQL always returns 200).
      await clearSession();
      return null;
    }

    throw error;
  }
}

const UPDATE_PROFILE_MUTATION = `
  mutation UpdateCustomerProfile(
    $id: ID!
    $firstName: String
    $lastName: String
    $displayName: String
    $email: String
  ) {
    updateCustomer(
      input: { id: $id, firstName: $firstName, lastName: $lastName, displayName: $displayName, email: $email }
    ) {
      customer { id }
    }
  }
`;

export async function updateCustomerProfile(input: {
  customerId: string;
  firstName: string;
  lastName: string;
  displayName: string;
  email: string;
}): Promise<{ error?: string }> {
  const session = await getSession();

  if (!session) return { error: "not-authenticated" };

  try {
    await fetchGraphQL(
      UPDATE_PROFILE_MUTATION,
      {
        id: input.customerId,
        firstName: input.firstName,
        lastName: input.lastName,
        displayName: input.displayName,
        email: input.email,
      },
      { Authorization: basicAuthHeader(session) },
    );

    return {};
  } catch {
    return { error: "Не вдалося зберегти зміни." };
  }
}
