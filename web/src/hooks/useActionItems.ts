import { useEffect, useCallback } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setMeetingItems, updateItem, removeItem } from '../store/actionItemsSlice';
import { actionItemService } from '../services/actionItemService';

export function useActionItems(meetingId: number) {
  const dispatch = useDispatch();
  const items = useSelector((s: RootState) => s.actionItems.itemsByMeeting[meetingId] ?? []);

  useEffect(() => {
    actionItemService.getByMeeting(meetingId).then(({ data }) => {
      dispatch(setMeetingItems({ meetingId, items: data }));
    }).catch(() => {});
  }, [meetingId, dispatch]);

  const handleToggle = useCallback(async (id: number) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    dispatch(updateItem({ ...item, completed: !item.completed }));
    await actionItemService.toggle(id).catch(() => {
      dispatch(updateItem(item)); // revert
    });
  }, [items, dispatch]);

  const handleDelete = useCallback(async (id: number) => {
    dispatch(removeItem({ meetingId, itemId: id }));
    await actionItemService.delete(id).catch(() => {});
  }, [meetingId, dispatch]);

  const handleGenerate = useCallback(async () => {
    const { data } = await actionItemService.generate(meetingId);
    dispatch(setMeetingItems({ meetingId, items: data }));
  }, [meetingId, dispatch]);

  return { items, handleToggle, handleDelete, handleGenerate };
}
