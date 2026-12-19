import { Head, Link } from '@inertiajs/react';
import { FolderTree, Tag, Truck, Package, Warehouse, Boxes } from 'lucide-react';

const importModules = [
    {
        title: 'Categories',
        description: 'Import category master data before importing items.',
        href: '/admin/categories/import',
        icon: FolderTree,
        status: 'Available',
    },
    {
        title: 'Brands',
        description: 'Import brand records used by your item master.',
        href: '/admin/brands/import',
        icon: Tag,
        status: 'Available',
    },
    {
        title: 'Suppliers',
        description: 'Import supplier records before importing items.',
        href: '/admin/suppliers/import',
        icon: Truck,
        status: 'Available',
    },
    {
        title: 'Items',
        description: 'Import item details, UOM conversions, and prices.',
        href: '/admin/items/import',
        icon: Package,
        status: 'Available',
    },
    {
        title: 'Opening Inventory',
        description:
            'Import initial opening stock quantities and unit costs for each warehouse.',
        href: '/admin/inventory/opening-inventories/import',
        icon: Warehouse,
        status: 'Available',
    },
];

export default function MasterDataImport() {
    return (
        <>
            <Head title="Master Data Import" />

            <div className="space-y-6 p-4">
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight">
                        Master Data Import
                    </h1>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Import your existing business master data during initial
                        system setup or data migration.
                    </p>
                </div>

                <div className="rounded-xl border bg-card p-5">
                    <h2 className="font-semibold">Recommended Import Sequence</h2>

                    <p className="mt-1 text-sm text-muted-foreground">
                        Import categories, brands, and suppliers first. Then import items
                        that reference these records. Once item master data is ready,
                        import the initial opening stock for each warehouse.
                    </p>

                    <p className="mt-3 text-sm font-medium">
                        Categories → Brands → Suppliers → Items → Opening Inventory
                    </p>

                    <p className="mt-2 text-sm text-muted-foreground">
                        Opening Inventory is strictly for initial system setup. Each
                        warehouse can have only one posted Opening Inventory document.
                        After posting, use the regular inventory workflows for subsequent
                        stock movements.
                    </p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {importModules.map((module) => {
                        const Icon = module.icon;
                        const isAvailable = module.status === 'Available';

                        return (
                            <div
                                key={module.title}
                                className="rounded-xl border bg-card p-5"
                            >
                                <div className="flex items-start justify-between">
                                    <div className="rounded-lg bg-muted p-2">
                                        <Icon className="size-5" />
                                    </div>

                                    <span className="text-xs text-muted-foreground">
                                        {module.status}
                                    </span>
                                </div>

                                <h2 className="mt-4 font-semibold">
                                    {module.title}
                                </h2>

                                <p className="mt-1 min-h-12 text-sm text-muted-foreground">
                                    {module.description}
                                </p>

                                {isAvailable ? (
                                    <Link
                                        href={module.href}
                                        className="mt-4 inline-flex text-sm font-medium text-primary hover:underline"
                                    >
                                        Open Import
                                    </Link>
                                ) : (
                                    <span className="mt-4 inline-block text-sm text-muted-foreground">
                                        Import module will be added
                                    </span>
                                )}
                            </div>
                        );
                    })}
                </div>
            </div>
        </>
    );
}

MasterDataImport.layout = {
    breadcrumbs: [
        {
            title: 'Business Setup',
            href: '/admin/master-data-import',
        },
        {
            title: 'Master Data Import',
            href: '/admin/master-data-import',
        },
    ],
};