import {
    createContext,
    useCallback,
    useContext,
    useState,
    type ReactNode,
} from 'react';

import { AlertTriangle, Info } from 'lucide-react';

type ConfirmationVariant = 'default' | 'warning' | 'destructive';

type ConfirmationOptions = {
    title: string;
    message: string;
    confirmLabel?: string;
    cancelLabel?: string;
    variant?: ConfirmationVariant;
};

type ConfirmationContextType = {
    confirm: (options: ConfirmationOptions) => Promise<boolean>;
};

type PendingConfirmation = ConfirmationOptions & {
    resolve: (confirmed: boolean) => void;
};

const ConfirmationContext =
    createContext<ConfirmationContextType | null>(null);

export function ConfirmationProvider({
    children,
}: {
    children: ReactNode;
}) {
    const [pending, setPending] =
        useState<PendingConfirmation | null>(null);

    const confirm = useCallback(
        (options: ConfirmationOptions): Promise<boolean> => {
            return new Promise((resolve) => {
                setPending({
                    ...options,
                    resolve,
                });
            });
        },
        [],
    );

    const handleResponse = (confirmed: boolean) => {
        pending?.resolve(confirmed);
        setPending(null);
    };

    return (
        <ConfirmationContext.Provider value={{ confirm }}>
            {children}

            {pending && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4">
                    <div
                        role="alertdialog"
                        aria-modal="true"
                        aria-labelledby="confirmation-title"
                        aria-describedby="confirmation-message"
                        className="w-full max-w-md rounded-xl border bg-background p-6 shadow-xl"
                    >
                        <div className="flex items-start gap-3">
                            <div
                                className={`flex size-10 shrink-0 items-center justify-center rounded-full ${
                                    pending.variant === 'destructive'
                                        ? 'bg-red-100 text-red-600'
                                        : pending.variant === 'warning'
                                        ? 'bg-amber-100 text-amber-600'
                                        : 'bg-blue-100 text-blue-600'
                                }`}
                            >
                                {pending.variant === 'default' ? (
                                    <Info className="size-5" />
                                ) : (
                                    <AlertTriangle className="size-5" />
                                )}
                            </div>

                            <div className="min-w-0 flex-1">
                                <h2
                                    id="confirmation-title"
                                    className="text-lg font-semibold"
                                >
                                    {pending.title}
                                </h2>

                                <p
                                    id="confirmation-message"
                                    className="mt-2 whitespace-pre-wrap text-sm text-muted-foreground"
                                >
                                    {pending.message}
                                </p>
                            </div>
                        </div>

                        <div className="mt-6 flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={() => handleResponse(false)}
                                className="cursor-pointer inline-flex h-9 items-center justify-center rounded-md border px-4 text-sm font-medium hover:bg-muted"
                            >
                                {pending.cancelLabel ?? 'Cancel'}
                            </button>

                            <button
                                type="button"
                                onClick={() => handleResponse(true)}
                                className={`cursor-pointer inline-flex h-9 items-center justify-center rounded-md px-4 text-sm font-medium text-white ${
                                    pending.variant === 'destructive'
                                        ? 'bg-red-600 hover:bg-red-700'
                                        : pending.variant === 'warning'
                                        ? 'bg-amber-600 hover:bg-amber-700'
                                        : 'bg-primary text-primary-foreground hover:opacity-90'
                                }`}
                            >
                                {pending.confirmLabel ?? 'Confirm'}
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </ConfirmationContext.Provider>
    );
}

export function useConfirmation() {
    const context = useContext(ConfirmationContext);

    if (!context) {
        throw new Error(
            'useConfirmation must be used within ConfirmationProvider',
        );
    }

    return context;
}