"use client";
import { Box, List, ListItemButton, ListItemText, IconButton } from "@mui/material";
import DeleteIcon from "@mui/icons-material/Close";

export default function ChatSidebar({
    conversations,
    activeId,
    onSelect,
    onRemove,
}) {
    return (
        <Box
            width="260px"
            bgcolor="#f5f5f5"
            borderRight="1px solid #ccc"
            overflow="auto"
        >
            <List>
                {conversations.map((c) => (
                    <ListItemButton
                        key={c.id}
                        selected={activeId === c.id}
                        onClick={() => onSelect(c)}
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                        }}
                    >
                        <ListItemText
                            primary={c.username}
                            secondary={c.status === 1 ? "Active" : "Hidden"}
                        />

                        {/* Remove from active menu */}
                        <IconButton
                            edge="end"
                            onClick={(e) => {
                                e.stopPropagation();
                                onRemove(c.id);
                            }}
                        >
                            <DeleteIcon fontSize="small" />
                        </IconButton>
                    </ListItemButton>
                ))}
            </List>
        </Box>
    );
}
