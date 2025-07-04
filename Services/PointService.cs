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
            if (pointList.Count == 0)
            {
                return ApiResponse<List<Point>>.SuccessResult(pointList, "Henüz hiç nokta eklenmemiş");
            }
            return ApiResponse<List<Point>>.SuccessResult(pointList, "Tüm noktalar başarıyla getirildi");
        }

        public ApiResponse<Point> GetPointById(int id)
        {
            var point = pointList.FirstOrDefault(p => p.Id == id);
            if (point == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }
            return ApiResponse<Point>.SuccessResult(point, "Nokta başarıyla getirildi");
        }

        public ApiResponse<Point> AddPoint(Point p)
        {
            if (p == null)
            {
                return ApiResponse<Point>.ErrorResult("Nokta bilgisi boş olamaz");
            }

            // id atama
            p.Id = nextId++;
            pointList.Add(p);

            return ApiResponse<Point>.SuccessResult(p, "Nokta başarıyla eklendi");
        }

        public ApiResponse<Point> UpdatePoint(int id, Point updatedPoint)
        {
            var existingPoint = pointList.FirstOrDefault(p => p.Id == id);
            if (existingPoint == null)
            {
                return ApiResponse<Point>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            if (updatedPoint == null)
            {
                return ApiResponse<Point>.ErrorResult("Güncellenecek nokta bilgisi boş olamaz");
            }

            //id hariç
            existingPoint.PointX = updatedPoint.PointX;
            existingPoint.PointY = updatedPoint.PointY;
            existingPoint.Name = updatedPoint.Name;

            return ApiResponse<Point>.SuccessResult(existingPoint, "Nokta başarıyla güncellendi");
        }

        public ApiResponse<bool> DeletePoint(int id)
        {
            var point = pointList.FirstOrDefault(p => p.Id == id);
            if (point == null)
            {
                return ApiResponse<bool>.ErrorResult($"ID {id} ile nokta bulunamadı");
            }

            pointList.Remove(point);
            return ApiResponse<bool>.SuccessResult(true, "Nokta başarıyla silindi");
        }
    }
}