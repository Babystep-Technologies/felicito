import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { format, parseISO } from 'date-fns';
import { Edit2, Eye, MoreHorizontal } from 'lucide-react';
import * as motion from 'motion/react-client';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { isMobile } from '@/lib/utils';
import { occasionLabel } from '@/lib/wishList';

export interface DashboardRegistry {
  externalId: string;
  title: string;
  occasion?: string | null;
  eventDate?: string | null;
  items: { id: string }[];
  insights?: { itemCount: number; coveredCount: number; purchasedCount: number } | null;
}

interface RegistriesListProps {
  registries: DashboardRegistry[];
  onDelete: (externalId: string) => void;
  // The "All" view previews only the first few registries.
  limit?: number;
}

/**
 * The dashboard's registries list (#245): one card per registry. Like the card and invitation
 * lists, the card opens the registry and its actions sit behind a "more" button: a dropdown on
 * desktop, a slide-up sheet on mobile.
 */
export const RegistriesList: React.FC<RegistriesListProps> = ({ registries, onDelete, limit }) => {
  const navigate = useNavigate();
  const [openSheetRegistryId, setOpenSheetRegistryId] = useState<string | null>(null);

  // The dashboard's ProductSection owns the empty state and the create button.
  if (registries.length === 0) return null;

  const visibleRegistries = limit ? registries.slice(0, limit) : registries;

  return (
    <div className="w-full">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3">
        {visibleRegistries.map(registry => {
          const occasion = occasionLabel(registry.occasion);
          const onEdit = () => navigate(`/registry/${registry.externalId}/edit`);
          const onPreview = () => navigate(`/registry/${registry.externalId}`);
          return (
            <Card key={registry.externalId} className="pop-hover">
              <CardContent
                className="flex h-full cursor-pointer flex-col gap-3 p-5"
                onClick={onPreview}
              >
                <div>
                  <h3 className="line-clamp-2 text-xl text-foreground">{registry.title}</h3>
                  <p className="text-sm text-muted-foreground">
                    {[
                      occasion,
                      registry.eventDate
                        ? format(parseISO(registry.eventDate), 'MMM d, yyyy')
                        : null,
                    ]
                      .filter(Boolean)
                      .join(' · ') || 'Registry'}
                  </p>
                </div>
                <p className="text-sm text-foreground/80">
                  {registry.items.length === 0
                    ? 'No items yet'
                    : registry.insights
                      ? `${registry.insights.coveredCount} of ${registry.insights.itemCount} covered` +
                        (registry.insights.purchasedCount > 0
                          ? ` · ${registry.insights.purchasedCount} bought`
                          : '')
                      : `${registry.items.length} ${registry.items.length === 1 ? 'item' : 'items'}`}
                </p>
                <div className="mt-auto flex justify-end" onClick={e => e.stopPropagation()}>
                  {isMobile() ? (
                    <>
                      <Button
                        size="icon"
                        aria-label="More actions"
                        className="bg-card text-foreground rounded-full border-2 border-ink shadow-pop-sm hover:bg-muted p-2"
                        onClick={() => setOpenSheetRegistryId(registry.externalId)}
                      >
                        <MoreHorizontal className="w-4 h-4" />
                      </Button>
                      <Sheet
                        open={openSheetRegistryId === registry.externalId}
                        onOpenChange={() => setOpenSheetRegistryId(null)}
                      >
                        <SheetContent side="bottom" className="text-black space-y-4 p-4 pb-12">
                          <motion.div
                            key="mobile-sheet"
                            initial={{ opacity: 0, scale: 0.95 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.95 }}
                            transition={{ duration: 0.25, ease: 'easeOut' }}
                            className="text-black space-y-4 p-4 pb-12"
                          >
                            <SheetHeader>
                              <SheetTitle>Registry Options</SheetTitle>
                            </SheetHeader>
                            <Button
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={onEdit}
                            >
                              <Edit2 className="w-4 h-4 mr-2" /> Edit
                            </Button>
                            <Button
                              variant="ghost"
                              className="w-full justify-start"
                              onClick={onPreview}
                            >
                              <Eye className="w-4 h-4 mr-2" /> Preview
                            </Button>
                            <Button
                              variant="ghost"
                              className="w-full justify-start text-red-600"
                              onClick={() => {
                                setOpenSheetRegistryId(null);
                                onDelete(registry.externalId);
                              }}
                            >
                              Delete
                            </Button>
                          </motion.div>
                        </SheetContent>
                      </Sheet>
                    </>
                  ) : (
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button
                          size="icon"
                          aria-label="More actions"
                          className="bg-card text-foreground rounded-full border-2 border-ink shadow-pop-sm hover:bg-muted p-2"
                        >
                          <MoreHorizontal className="w-4 h-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={onEdit}>
                          <Edit2 className="w-4 h-4 mr-2" /> Edit
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={onPreview}>
                          <Eye className="w-4 h-4 mr-2" /> Preview
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          onClick={() => onDelete(registry.externalId)}
                          className="text-red-600"
                        >
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
};
