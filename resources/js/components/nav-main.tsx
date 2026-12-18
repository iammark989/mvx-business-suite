import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import {
    ChevronDown,
    LayoutGrid,
    DollarSign,
    Package,
    Ruler,
    ShieldCheck,
    Tags,
    Truck,
    Users,
    Warehouse,
    SlidersHorizontal,
    ClipboardList,
    ShoppingCart,
    ContactRound,
    ClipboardCheck,
} from 'lucide-react';

import {
    Collapsible,
    CollapsibleContent,
    CollapsibleTrigger,
} from '@/components/ui/collapsible';

import {
    SidebarGroup,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
    SidebarMenuSub,
    SidebarMenuSubButton,
    SidebarMenuSubItem,
} from '@/components/ui/sidebar';

import { useCurrentUrl } from '@/hooks/use-current-url';
import { dashboard } from '@/routes';
import users from '@/routes/users';

export function NavMain() {
    const { auth } = usePage().props;
    const { isCurrentUrl, isCurrentOrParentUrl } = useCurrentUrl();

    // Dashboard
    const canViewDashboard = auth.permissions.includes('dashboard.view');

    // Item Master
    const canViewItems = auth.permissions.includes('items.view');

    // Inventory
    const canViewWarehouses = auth.permissions.includes('warehouses.view');
    const canViewInventoryStocks = auth.permissions.includes('inventory.view');
    const canViewOpeningInventories = auth.permissions.includes('opening-inventories.view',);
    const canViewPhysicalInventoryCounts = auth.permissions.includes('physical-inventory-counts.view',);

    // Business Setup
    const canImportItems = auth.permissions.includes('items.import');
    const canViewUoms = auth.permissions.includes('uoms.view');
    const canViewCategories = auth.permissions.includes('categories.view');
    const canViewSuppliers = auth.permissions.includes('suppliers.view');
    const canViewBrands = auth.permissions.includes('brands.view');
    const canViewPriceTypes = auth.permissions.includes('price-types.view');
    const canViewTaxConfigurations = auth.permissions.includes('tax-configurations.view',);
    
    // Administration
    const canViewUsers = auth.permissions.includes('users.view');

    // Purchasing
    // Purchase Orders and Goods Receipts will be added when implemented.
    const canViewPurchaseOrders = auth.permissions.includes(
        'purchase-orders.view',
    );

    // Sales
    const canViewSales = auth.permissions.includes('sales-orders.view');
    const canViewCustomers = auth.permissions.includes('customers.view');

    const canViewGoodsReceipts = auth.permissions.includes(
        'goods-receipts.view',
    );

    const isPurchaseOrdersSectionActive =
        isCurrentOrParentUrl('/admin/purchase-orders');

    const isGoodsReceiptsSectionActive =
        isCurrentOrParentUrl('/admin/goods-receipts');

    const isPurchasingSectionActive =
        isPurchaseOrdersSectionActive || isGoodsReceiptsSectionActive;

    const isSalesSectionActive =
    isCurrentOrParentUrl('/admin/sales') ||
    isCurrentOrParentUrl('/admin/customers');

    // Active navigation states
    const isUsersSectionActive = isCurrentOrParentUrl(users.index());
    const isUomsSectionActive = isCurrentOrParentUrl('/admin/uoms');
    const isCategoriesSectionActive = isCurrentOrParentUrl('/admin/categories');
    const isSuppliersSectionActive = isCurrentOrParentUrl('/admin/suppliers');
    const isBrandsSectionActive = isCurrentOrParentUrl('/admin/brands');
    const isPriceTypesSectionActive = isCurrentOrParentUrl('/admin/price-types');
    const isTaxConfigurationsSectionActive = isCurrentOrParentUrl('/admin/tax-configurations',);
    const isItemsSectionActive = isCurrentOrParentUrl('/admin/items');

    const isWarehousesSectionActive = isCurrentOrParentUrl('/admin/warehouses');
    const isInventoryStocksSectionActive = isCurrentOrParentUrl('/admin/inventory/stocks',);
    const isOpeningInventoriesSectionActive = isCurrentOrParentUrl('/admin/inventory/opening-inventories',);
    const isPhysicalInventoryCountsSectionActive = isCurrentOrParentUrl('/admin/inventory/physical-inventory-counts',);

    const isInventorySectionActive = isWarehousesSectionActive || isInventoryStocksSectionActive || isOpeningInventoriesSectionActive || isPhysicalInventoryCountsSectionActive;
    
    const isBusinessSetupSectionActive =
        isUomsSectionActive ||
        isCategoriesSectionActive ||
        isBrandsSectionActive ||
        isSuppliersSectionActive ||
        isPriceTypesSectionActive ||
        isCurrentOrParentUrl('/admin/items/import') ||
        isTaxConfigurationsSectionActive;

    const [inventoryOpen, setInventoryOpen] = useState(
        isInventorySectionActive,
    );

    const [administrationOpen, setAdministrationOpen] = useState(
        isUsersSectionActive,
    );

    const [businessSetupOpen, setBusinessSetupOpen] = useState(
        isBusinessSetupSectionActive,
    );

    const [purchasingOpen, setPurchasingOpen] = useState(
        isPurchasingSectionActive,
    );

    const [salesOpen, setSalesOpen] = useState(isSalesSectionActive);


    useEffect(() => {
        if (isInventorySectionActive) {
            setInventoryOpen(true);
        }
    }, [isInventorySectionActive]);

    useEffect(() => {
        if (isUsersSectionActive) {
            setAdministrationOpen(true);
        }
    }, [isUsersSectionActive]);

    useEffect(() => {
        if (isBusinessSetupSectionActive) {
            setBusinessSetupOpen(true);
        }
    }, [isBusinessSetupSectionActive]);

    useEffect(() => {
        if (isPurchasingSectionActive) {
            setPurchasingOpen(true);
        }
    }, [isPurchasingSectionActive]);

    useEffect(() => {
        if (isSalesSectionActive) {
            setSalesOpen(true);
        }
    }, [isSalesSectionActive]);

    return (
        <>
            {/* Dashboard */}
            {canViewDashboard && (
                <SidebarGroup className="px-2 py-0">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={isCurrentUrl(dashboard())}
                                tooltip="Dashboard"
                            >
                                <Link href={dashboard()} prefetch>
                                    <LayoutGrid />
                                    <span>Dashboard</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            )}

            {/* Item Master */}
            {canViewItems && (
                <SidebarGroup className="px-2 py-0">
                    <SidebarMenu>
                        <SidebarMenuItem>
                            <SidebarMenuButton
                                asChild
                                isActive={isItemsSectionActive}
                                tooltip="Item Master"
                            >
                                <Link href="/admin/items" prefetch>
                                    <Package />
                                    <span>Item Master</span>
                                </Link>
                            </SidebarMenuButton>
                        </SidebarMenuItem>
                    </SidebarMenu>
                </SidebarGroup>
            )}

            {/* Inventory */}
            {(
                canViewWarehouses ||
                canViewInventoryStocks ||
                canViewOpeningInventories ||
                canViewPhysicalInventoryCounts
            ) && (
                <SidebarGroup className="px-2 py-0">
                    <Collapsible
                        open={inventoryOpen}
                        onOpenChange={setInventoryOpen}
                        className="group/collapsible"
                    >
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip="Inventory"
                                        isActive={isInventorySectionActive}
                                    >
                                        <Warehouse />
                                        <span>Inventory</span>
                                        <ChevronDown
                                            className={`ml-auto transition-transform duration-200 ${
                                                inventoryOpen ? 'rotate-180' : ''
                                            }`}
                                        />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                asChild
                                                isActive={isWarehousesSectionActive}
                                            >
                                                <Link
                                                    href="/admin/warehouses"
                                                    prefetch
                                                >
                                                    <Warehouse />
                                                    <span>Warehouse Management</span>
                                                </Link>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>

                                        {canViewInventoryStocks && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isInventoryStocksSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/inventory/stocks"
                                                        prefetch
                                                    >
                                                        <Package />
                                                        <span>Stock Management</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                         {canViewOpeningInventories && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isOpeningInventoriesSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/inventory/opening-inventories"
                                                        prefetch
                                                    >
                                                        <ClipboardList />
                                                        <span>Opening Inventory</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewPhysicalInventoryCounts && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isPhysicalInventoryCountsSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/inventory/physical-inventory-counts"
                                                        prefetch
                                                    >
                                                        <ClipboardCheck />
                                                        <span>Physical Inventory Count</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}    

                                    </SidebarMenuSub>

                                   
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </Collapsible>
                </SidebarGroup>
            )}

            {/* Purchasing */}
            
            {/* Purchasing */}
            {(canViewPurchaseOrders || canViewGoodsReceipts) && (
                <SidebarGroup className="px-2 py-0">
                    <Collapsible
                        open={purchasingOpen}
                        onOpenChange={setPurchasingOpen}
                        className="group/collapsible"
                    >
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip="Purchasing"
                                        isActive={isPurchasingSectionActive}
                                    >
                                        <ClipboardList />
                                        <span>Purchasing</span>
                                        <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        {canViewPurchaseOrders && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isPurchaseOrdersSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/purchase-orders"
                                                        prefetch
                                                    >
                                                        <ClipboardList />
                                                        <span>Purchase Orders</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewGoodsReceipts && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isGoodsReceiptsSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/goods-receipts"
                                                        prefetch
                                                    >
                                                        <Truck />
                                                        <span>Goods Receipts</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </Collapsible>
                </SidebarGroup>
            )}

            {/* Sales */}
            {(canViewSales || canViewCustomers) && (
                <SidebarGroup className="px-2 py-0">
                    <Collapsible
                        open={salesOpen}
                        onOpenChange={setSalesOpen}
                        className="group/collapsible"
                    >
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip="Sales"
                                        isActive={isSalesSectionActive}
                                    >
                                        <ShoppingCart />
                                        <span>Sales</span>
                                        <ChevronDown className="ml-auto transition-transform group-data-[state=open]/collapsible:rotate-180" />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        {canViewSales && (
                                            <>
                                                <SidebarMenuSubItem>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={
                                                            isCurrentUrl('/admin/sales') ||
                                                            isCurrentUrl('/admin/sales/')
                                                        }
                                                    >
                                                        <Link href="/admin/sales" prefetch>
                                                            <ShoppingCart />
                                                            <span>Sales Orders</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>

                                                <SidebarMenuSubItem>
                                                    <SidebarMenuSubButton
                                                        asChild
                                                        isActive={isCurrentUrl('/admin/sales/create')}
                                                    >
                                                        <Link href="/admin/sales/create" prefetch>
                                                            <Package />
                                                            <span>Create Sales Order</span>
                                                        </Link>
                                                    </SidebarMenuSubButton>
                                                </SidebarMenuSubItem>
                                            </>
                                        )}

                                        {canViewCustomers && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isCurrentOrParentUrl('/admin/customers')}
                                                >
                                                    <Link href="/admin/customers" prefetch>
                                                        <ContactRound />
                                                        <span>Customers</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </Collapsible>
                </SidebarGroup>
            )}


            {/* Business Setup */}
            {(canImportItems ||
                canViewUoms ||
                canViewCategories ||
                canViewBrands ||
                canViewSuppliers ||
                canViewPriceTypes ||
                canViewTaxConfigurations) && (
                <SidebarGroup className="px-2 py-0">
                    <Collapsible
                        open={businessSetupOpen}
                        onOpenChange={setBusinessSetupOpen}
                        className="group/collapsible"
                    >
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip="Business Setup"
                                        isActive={isBusinessSetupSectionActive}
                                    >
                                        <SlidersHorizontal />
                                        <span>Business Setup</span>
                                        <ChevronDown
                                            className={`ml-auto transition-transform duration-200 ${
                                                businessSetupOpen
                                                    ? 'rotate-180'
                                                    : ''
                                            }`}
                                        />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        {canImportItems && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isCurrentOrParentUrl('/admin/master-data-import')}
                                                >
                                                    <Link href="/admin/master-data-import" prefetch>
                                                        <ClipboardList />
                                                        <span>Master Data Import</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}
                                        {canViewUoms && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isUomsSectionActive}
                                                >
                                                    <Link href="/admin/uoms" prefetch>
                                                        <Ruler />
                                                        <span>Unit of Measure</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewCategories && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isCategoriesSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/categories"
                                                        prefetch
                                                    >
                                                        <Tags />
                                                        <span>Categories</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewBrands && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isBrandsSectionActive}
                                                >
                                                    <Link href="/admin/brands" prefetch>
                                                        <Tags />
                                                        <span>Brand Master</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewSuppliers && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isSuppliersSectionActive}
                                                >
                                                    <Link
                                                        href="/admin/suppliers"
                                                        prefetch
                                                    >
                                                        <Truck />
                                                        <span>Suppliers</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewPriceTypes && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isPriceTypesSectionActive}
                                                >
                                                    <Link href="/admin/price-types" prefetch>
                                                        <DollarSign />
                                                        <span>Price Type Management</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}

                                        {canViewTaxConfigurations && (
                                            <SidebarMenuSubItem>
                                                <SidebarMenuSubButton
                                                    asChild
                                                    isActive={isTaxConfigurationsSectionActive}
                                                >
                                                    <Link href="/admin/tax-configurations" prefetch>
                                                        <SlidersHorizontal />
                                                        <span>Tax Configuration</span>
                                                    </Link>
                                                </SidebarMenuSubButton>
                                            </SidebarMenuSubItem>
                                        )}
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </Collapsible>
                </SidebarGroup>
            )}

            {/* Administration */}
            {canViewUsers && (
                <SidebarGroup className="px-2 py-0">
                    <Collapsible
                        open={administrationOpen}
                        onOpenChange={setAdministrationOpen}
                        className="group/collapsible"
                    >
                        <SidebarMenu>
                            <SidebarMenuItem>
                                <CollapsibleTrigger asChild>
                                    <SidebarMenuButton
                                        tooltip="Administration"
                                        isActive={isUsersSectionActive}
                                    >
                                        <ShieldCheck />
                                        <span>Administration</span>
                                        <ChevronDown
                                            className={`ml-auto transition-transform duration-200 ${
                                                administrationOpen
                                                    ? 'rotate-180'
                                                    : ''
                                            }`}
                                        />
                                    </SidebarMenuButton>
                                </CollapsibleTrigger>

                                <CollapsibleContent>
                                    <SidebarMenuSub>
                                        <SidebarMenuSubItem>
                                            <SidebarMenuSubButton
                                                asChild
                                                isActive={isUsersSectionActive}
                                            >
                                                <Link href={users.index()} prefetch>
                                                    <Users />
                                                    <span>User Management</span>
                                                </Link>
                                            </SidebarMenuSubButton>
                                        </SidebarMenuSubItem>
                                    </SidebarMenuSub>
                                </CollapsibleContent>
                            </SidebarMenuItem>
                        </SidebarMenu>
                    </Collapsible>
                </SidebarGroup>
            )}
        </>
    );
}