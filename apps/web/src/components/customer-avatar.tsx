import { Avatar, AvatarFallback, AvatarImage } from "@workspace/ui/components/avatar"

type Props = {
  name: string
  className?: string
}

export function CustomerAvatar({ name, className = "size-7" }: Props) {
  const avatar = name.toLowerCase().normalize("NFD").replace(/\p{M}/gu, "")

  return (
    <Avatar aria-hidden="true" data-customer={name} className={className}>
      <AvatarImage src={`/avatars/${avatar}.svg`} alt="" />
      <AvatarFallback>{name[0]}</AvatarFallback>
    </Avatar>
  )
}
