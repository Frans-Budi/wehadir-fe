"use client";

import { useState } from "react"
import { id as idLocale } from "date-fns/locale"
import { HugeiconsIcon } from "@hugeicons/react"
import { Calendar03Icon, Cancel01Icon } from "@hugeicons/core-free-icons"
import { Button } from "@/components/ui/button"
import { Calendar } from "@/components/ui/calendar"
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover"
import {
  formatWorkDateShort,
  getJakartaDateString,
  parseWorkDate,
} from "@/lib/date"
import { cn } from "@/lib/utils"

export function DatePicker({
  value,
  onChange,
  placeholder = "Pilih tanggal",
  disabled = false,
  className,
}: {
  value?: string
  onChange: (value: string | undefined) => void
  placeholder?: string
  disabled?: boolean
  className?: string
}) {
  const selected = value ? parseWorkDate(value) : undefined
  const [open, setOpen] = useState(false)

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          type="button"
          variant="outline"
          disabled={disabled}
          data-empty={!value}
          className={cn(
            "h-10 justify-start bg-card px-3 font-normal data-[empty=true]:text-muted-foreground",
            className,
          )}
        >
          <HugeiconsIcon
            icon={Calendar03Icon}
            strokeWidth={1.8}
            data-icon="inline-start"
          />
          {value ? formatWorkDateShort(value) : placeholder}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-auto p-0" align="end">
        <Calendar
          mode="single"
          selected={selected}
          locale={idLocale}
          onSelect={(date) => {
            onChange(date ? getJakartaDateString(date) : undefined)
            setOpen(false)
          }}
          captionLayout="label"
        />
        {value && (
          <div className="border-t p-2">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-muted-foreground"
              onClick={() => {
                onChange(undefined)
                setOpen(false)
              }}
            >
              <HugeiconsIcon
                icon={Cancel01Icon}
                strokeWidth={1.8}
                data-icon="inline-start"
              />
              Hapus tanggal
            </Button>
          </div>
        )}
      </PopoverContent>
    </Popover>
  )
}
