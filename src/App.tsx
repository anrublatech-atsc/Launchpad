import { useEffect, useState } from 'react';
import {
  DIRECTORY_BUSINESSES,
  INITIAL_ORDERS,
  INITIAL_TODO_TASKS,
  TODO_PHASES,
  WAVE_1_SHOPS,
} from './data/pointFortinData';
import type {
  AppView,
  CartItem,
  DemoShop,
  LeadStage,
  OrderRecord,
  OrderStatus,
  PilotConfig,
  ShopEventCounts,
  ShopEventType,
  ShopItem,
  TodoTask,
} from './types';
import { Header } from './components/Header';
import { StorefrontView } from './components/StorefrontView';
import { CartDrawer } from './components/CartDrawer';
import { LinkSettingsModal } from './components/LinkSettingsModal';
import { OwnerDeskView } from './components/OwnerDeskView';
import { ProofReportView } from './components/ProofReportView';
import { TodoPlanView } from './components/TodoPlanView';
import { DirectoryView } from './components/DirectoryView';

const STORAGE_KEYS = {
  orders: 'trinicart_orders_v2',
  tasks: 'trinicart_tasks_v2',
  stages: 'trinicart_lead_stages_v2',
  cart: 'trinicart_cart_v2',
  baseUrl: 'trinicart_base_url_v1',
  linkMode: 'trinicart_link_mode_v1',
  events: 'trinicart_shop_events_v2',
  pilots: 'trinicart_pilot_configs_v3',
};

function createDefaultPilots(): Record<string, PilotConfig> {
  const today = new Date().toISOString().slice(0, 10);
  return Object.fromEntries(
    WAVE_1_SHOPS.map((shop) => [
      shop.id,
      {
        status: 'free_pilot',
        startDate: today,
        trialDays: 90,
        revenueGoalTTD: shop.kind === 'grocery' ? 4500 : 2500,
        monthlyFeeTTD: shop.kind === 'grocery' ? 450 : 300,
        domainOwner: 'you',
      },
    ])
  );
}

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<AppView>('storefronts');
  const [activeShopId, setActiveShopId] = useState<string>(WAVE_1_SHOPS[0].id);
  const [cartOpen, setCartOpen] = useState(false);
  const [linkModalOpen, setLinkModalOpen] = useState(false);

  const [triniCartBaseUrl, setTriniCartBaseUrl] = useState<string>(() =>
    readStorage<string>(STORAGE_KEYS.baseUrl, '')
  );
  const [linkMode, setLinkMode] = useState<'demo_drawer' | 'external_url'>(() =>
    readStorage<'demo_drawer' | 'external_url'>(
      STORAGE_KEYS.linkMode,
      'demo_drawer'
    )
  );

  const [cartItems, setCartItems] = useState<CartItem[]>(() =>
    readStorage<CartItem[]>(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readStorage<OrderRecord[]>(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [tasks, setTasks] = useState<TodoTask[]>(() =>
    readStorage<TodoTask[]>(STORAGE_KEYS.tasks, INITIAL_TODO_TASKS)
  );
  const [leadStages, setLeadStages] = useState<Record<string, LeadStage>>(() =>
    readStorage<Record<string, LeadStage>>(STORAGE_KEYS.stages, {})
  );
  const [eventCounts, setEventCounts] = useState<Record<string, ShopEventCounts>>(() =>
    readStorage<Record<string, ShopEventCounts>>(STORAGE_KEYS.events, {})
  );
  const [pilotConfigs, setPilotConfigs] = useState<Record<string, PilotConfig>>(() =>
    readStorage<Record<string, PilotConfig>>(
      STORAGE_KEYS.pilots,
      createDefaultPilots()
    )
  );
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.events, JSON.stringify(eventCounts));
    } catch {
      // Ignore storage errors
    }
  }, [eventCounts]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.pilots, JSON.stringify(pilotConfigs));
    } catch {
      // Ignore storage errors
    }
  }, [pilotConfigs]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.baseUrl, JSON.stringify(triniCartBaseUrl));
    } catch {
      // Ignore storage errors
    }
  }, [triniCartBaseUrl]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.linkMode, JSON.stringify(linkMode));
    } catch {
      // Ignore storage errors
    }
  }, [linkMode]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cartItems));
    } catch {
      // Ignore storage errors
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.tasks, JSON.stringify(tasks));
    } catch {
      // Ignore storage errors
    }
  }, [tasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.stages, JSON.stringify(leadStages));
    } catch {
      // Ignore storage errors
    }
  }, [leadStages]);

  const showNotice = (text: string) => {
    setNotice(text);
    window.setTimeout(() => {
      setNotice((prev) => (prev === text ? null : prev));
    }, 2600);
  };

  const handleAddItem = (shop: DemoShop, item: ShopItem) => {
    setCartItems((prev) => {
      const differentShop = prev.length > 0 && prev[0].shopId !== shop.id;
      const base = differentShop ? [] : prev;
      const existing = base.find((c) => c.itemId === item.id);
      if (differentShop) {
        showNotice(`Started a new preview cart for ${shop.shortName}.`);
      }
      if (existing) {
        return base.map((c) =>
          c.itemId === item.id ? { ...c, quantity: c.quantity + 1 } : c
        );
      }
      return [
        ...base,
        {
          itemId: item.id,
          shopId: shop.id,
          name: item.name,
          priceTTD: item.priceTTD,
          quantity: 1,
          meta: item.meta,
        },
      ];
    });
  };

  const handleUpdateQty = (itemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((c) =>
          c.itemId === itemId ? { ...c, quantity: c.quantity + delta } : c
        )
        .filter((c) => c.quantity > 0)
    );
  };

  const handleClearCart = () => setCartItems([]);

  const handlePlaceOrder = (order: OrderRecord) => {
    setOrders((prev) => [order, ...prev]);
    showNotice(`Sent ${order.id} to Owner Desk.`);
  };

  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleTogglePaid = (orderId: string, paid: boolean) => {
    setOrders((prev) =>
      prev.map((o) =>
        o.id === orderId
          ? { ...o, paid, status: paid ? 'fulfilled' : o.status }
          : o
      )
    );
  };

  const handleResetOrders = () => {
    setOrders(INITIAL_ORDERS);
    showNotice('Sample orders restored.');
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t))
    );
  };

  const handleAddTask = (
    phase: 1 | 2 | 3 | 4,
    title: string,
    detail: string
  ) => {
    const newTask: TodoTask = {
      id: `custom-${Date.now()}`,
      phase,
      title,
      detail,
      done: false,
      custom: true,
    };
    setTasks((prev) => [...prev, newTask]);
    showNotice(`Added task to Phase ${phase}.`);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleResetTasks = () => {
    setTasks(INITIAL_TODO_TASKS);
    showNotice('Checklist reset to default sequence.');
  };

  const handleUpdateLeadStage = (businessId: string, stage: LeadStage) => {
    setLeadStages((prev) => ({ ...prev, [businessId]: stage }));
  };

  const handleOpenShopDemo = (shopId: string) => {
    setActiveShopId(shopId);
    setActiveView('storefronts');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSaveBaseUrl = (url: string) => {
    setTriniCartBaseUrl(url);
    showNotice(
      url ? 'Saved TriniCart base URL for all 5 websites.' : 'Cleared external TriniCart URL.'
    );
  };

  const handleTrackEvent = (shopId: string, event: ShopEventType) => {
    setEventCounts((prev) => {
      const current = prev[shopId] ?? { menu: 0, trinicart: 0, whatsapp: 0, maps: 0 };
      return {
        ...prev,
        [shopId]: {
          ...current,
          [event]: current[event] + 1,
        },
      };
    });
  };

  const handleUpdatePilotConfig = (shopId: string, patch: Partial<PilotConfig>) => {
    setPilotConfigs((prev) => ({
      ...prev,
      [shopId]: {
        ...(prev[shopId] ?? createDefaultPilots()[shopId]),
        ...patch,
      },
    }));
  };

  const handleResetEvents = () => {
    setEventCounts({});
    showNotice('Tap counters reset to zero.');
  };

  const isExternallyLinked =
    linkMode === 'external_url' && Boolean(triniCartBaseUrl.trim());

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F7F4] text-[#141916]">
      <Header
        activeView={activeView}
        onChangeView={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        onOpenLinkSettings={() => setLinkModalOpen(true)}
        isExternallyLinked={isExternallyLinked}
      />

      <main className="flex-1">
        {activeView === 'storefronts' && (
          <StorefrontView
            shops={WAVE_1_SHOPS}
            activeShopId={activeShopId}
            onSelectShop={setActiveShopId}
            cartItems={cartItems}
            triniCartBaseUrl={triniCartBaseUrl}
            linkMode={linkMode}
            onOpenLinkSettings={() => setLinkModalOpen(true)}
            onAddItem={handleAddItem}
            onUpdateQty={handleUpdateQty}
            onOpenCart={() => setCartOpen(true)}
            onTrackEvent={handleTrackEvent}
          />
        )}

        {activeView === 'desk' && (
          <OwnerDeskView
            orders={orders}
            shops={WAVE_1_SHOPS}
            onUpdateStatus={handleUpdateOrderStatus}
            onTogglePaid={handleTogglePaid}
            onResetOrders={handleResetOrders}
          />
        )}

        {activeView === 'proof' && (
          <ProofReportView
            shops={WAVE_1_SHOPS}
            orders={orders}
            eventCounts={eventCounts}
            pilotConfigs={pilotConfigs}
            onUpdatePilotConfig={handleUpdatePilotConfig}
            onLogAttributedOrder={(order) => {
              setOrders((prev) => [order, ...prev]);
              showNotice(`Logged ${order.id} into Proof Report & Owner Desk.`);
            }}
            onResetEvents={handleResetEvents}
          />
        )}

        {activeView === 'todo' && (
          <TodoPlanView
            phases={TODO_PHASES}
            tasks={tasks}
            onToggleTask={handleToggleTask}
            onAddTask={handleAddTask}
            onDeleteTask={handleDeleteTask}
            onResetTasks={handleResetTasks}
            onOpenShopDemo={handleOpenShopDemo}
          />
        )}

        {activeView === 'directory' && (
          <DirectoryView
            businesses={DIRECTORY_BUSINESSES}
            leadStages={leadStages}
            onUpdateStage={handleUpdateLeadStage}
            onOpenShopDemo={handleOpenShopDemo}
          />
        )}
      </main>

      <footer className="border-t border-[#DFE4DC] bg-[#F6F7F4] mt-12">
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-[#525C56]">
          <span>Point 14 Sites · Standalone websites for Point Fortin small businesses</span>
          <span>Ready to connect to your TriniCart repo whenever you share it</span>
        </div>
      </footer>

      <LinkSettingsModal
        open={linkModalOpen}
        onClose={() => setLinkModalOpen(false)}
        triniCartBaseUrl={triniCartBaseUrl}
        onSaveBaseUrl={handleSaveBaseUrl}
        linkMode={linkMode}
        onChangeLinkMode={setLinkMode}
        shops={WAVE_1_SHOPS}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        shops={WAVE_1_SHOPS}
        cartItems={cartItems}
        onUpdateQty={handleUpdateQty}
        onClearCart={handleClearCart}
        onPlaceOrder={handlePlaceOrder}
        onOpenDesk={() => {
          setActiveView('desk');
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
      />

      {notice && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-40 px-4 py-2.5 text-xs font-medium text-white bg-[#141916] rounded-lg shadow-lg animate-fade-in"
        >
          {notice}
        </div>
      )}
    </div>
  );
}
