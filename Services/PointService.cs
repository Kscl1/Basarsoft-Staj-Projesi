using Basarsoft_Staj.Interfaces;
using Basarsoft_Staj.Models;

namespace Basarsoft_Staj.Services
{
    public class PointService : IPointService
    {
        private static readonly List<Point> pointList = new List<Point>();
        private static int nextId = 1;

        public ApiResponse<List<Point>> GetAllPoints()
        {
            try
            {
                if (pointList.Count == 0)
                {
                    return ApiResponse<List<Point>>.SuccessResult(pointList, "Henüz hiç nokta eklenmemi?");
                }
                return ApiResponse<List<Point>>.SuccessResult(pointList, "Tüm noktalar ba?ar?yla getirildi");
            }
            catch (Exception ex)
            {
                return ApiResponse<List<Point>>.ErrorResult("Noktalar getirilirken hata olu?tu", new List<string> { ex.Message });
            }
        }

        public ApiResponse<Point> GetPointById(int id)
        {
            try
            {
                var point = pointList.FirstOrDefault(p => p.Id == id);
                if (point == null)
                {
                    return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamad?");
                }
                return ApiResponse<Point>.SuccessResult(point, "Nokta ba?ar?yla getirildi");
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta getirilirken hata olu?tu", new List<string> { ex.Message });
            }
        }

        public ApiResponse<Point> AddPoint(Point p)
        {
            try
            {
                if (p == null)
                {
                    return ApiResponse<Point>.ErrorResult("Nokta bilgisi bo? olamaz");
                }

                if (string.IsNullOrWhiteSpace(p.Name))
                {
                    return ApiResponse<Point>.ErrorResult("Nokta ad? bo? olamaz");
                }

                // id atamas?
                p.Id = nextId++;
                pointList.Add(p);

                return ApiResponse<Point>.SuccessResult(p, "Nokta ba?ar?yla eklendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta eklenirken hata olu?tu", new List<string> { ex.Message });
            }
        }

        public ApiResponse<Point> UpdatePoint(int id, Point updatedPoint)
        {
            try
            {
                var existingPoint = pointList.FirstOrDefault(p => p.Id == id);
                if (existingPoint == null)
                {
                    return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamad?");
                }

                if (updatedPoint == null)
                {
                    return ApiResponse<Point>.ErrorResult("Güncellenecek nokta bilgisi bo? olamaz");
                }

                if (string.IsNullOrWhiteSpace(updatedPoint.Name))
                {
                    return ApiResponse<Point>.ErrorResult("Nokta ad? bo? olamaz");
                }

                // id koru, kalan? güncelle
                existingPoint.PointX = updatedPoint.PointX;
                existingPoint.PointY = updatedPoint.PointY;
                existingPoint.Name = updatedPoint.Name;

                return ApiResponse<Point>.SuccessResult(existingPoint, "Nokta ba?ar?yla güncellendi");
            }
            catch (Exception ex)
            {
                return ApiResponse<Point>.ErrorResult("Nokta güncellenirken hata olu?tu", new List<string> { ex.Message });
            }
        }

        public ApiResponse<bool> DeletePoint(int id)
        {
            try
            {
                var point = pointList.FirstOrDefault(p => p.Id == id);
                if (point == null)
                {
                    return ApiResponse<bool>.ErrorResult($"ID {id} ile nokta bulunamad?");
                }

                pointList.Remove(point);
                return ApiResponse<bool>.SuccessResult(true, "Nokta ba?ar?yla silindi");
            }
            catch (Exception ex)
            {
                return ApiResponse<bool>.ErrorResult("Nokta silinirken hata olu?tu", new List<string> { ex.Message });
            }
        }
    }
}